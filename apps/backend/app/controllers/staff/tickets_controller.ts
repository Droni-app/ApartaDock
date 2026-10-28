import type { HttpContext } from '@adonisjs/core/http'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import { DateTime } from 'luxon'
import mail from '@adonisjs/mail/services/main'
import Ticket from '#models/ticket'
import TicketReply from '#models/ticket_reply'
import User from '#models/user'
import { replyTicketValidator, updateTicketValidator } from '#validators/staff/ticket'

const STATUS_LABELS: Record<string, string> = {
  open: 'Abierto',
  pending: 'Pendiente',
  accepted: 'Aceptado',
  solved: 'Resuelto',
  rejected: 'Rechazado',
  close: 'Cerrado',
}

const RESPONDER_LABELS: Record<string, string> = {
  admin: 'La administración',
  board: 'El consejo de administración',
  security: 'Seguridad',
}

interface StatusCountRow {
  status: string
  total: number | string
}

/**
 * Admin sees every ticket; board and security only the ones addressed to
 * them (their role is listed in the ticket's `owners` JSON array).
 */
function scopeToUser(query: ModelQueryBuilderContract<typeof Ticket>, user: User) {
  if (user.role !== 'admin') {
    query.where('tickets.owners', 'like', `%"${user.role}"%`)
  }
  return query
}

export default class TicketsController {
  /**
   * Ticket count per status within the user's scope
   */
  async summary({ auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const rows = (await scopeToUser(Ticket.query(), user)
      .pojo()
      .select('status')
      .count('* as total')
      .groupBy('status')) as StatusCountRow[]

    return rows.map((row) => ({ status: row.status, total: Number(row.total) }))
  }

  /**
   * Display a list of resource
   */
  async index({ auth, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const page = Number(request.input('page', 1))
    const perPage = Number(request.input('perPage', 20))
    const q = request.input('q', '')
    const status = request.input('status', '')
    const priority = request.input('priority', '')
    const owner = request.input('owner', '')

    const tickets = await scopeToUser(Ticket.query(), user)
      .if(q, (query) => {
        query.where((subQuery) => {
          subQuery
            .whereILike('name', `%${q}%`)
            .orWhereHas('unit', (unitQuery) => unitQuery.whereILike('name', `%${q}%`))
            .orWhereHas('user', (userQuery) => userQuery.whereILike('fullName', `%${q}%`))
        })
      })
      .if(status, (query) => query.where('status', status))
      .if(priority === 'none', (query) => query.whereNull('priority'))
      .if(priority && priority !== 'none', (query) => query.where('priority', priority))
      .if(owner, (query) => query.where('owners', 'like', `%"${owner}"%`))
      .preload('unit')
      .preload('user', (userQuery) => userQuery.select('id', 'fullName'))
      .withCount('replies')
      .orderBy('updatedAt', 'desc')
      .paginate(page, perPage)

    return tickets
  }

  /**
   * Show individual record
   */
  async show({ auth, params }: HttpContext) {
    const user = auth.getUserOrFail()
    const ticket = await scopeToUser(Ticket.query(), user)
      .where('id', params.id)
      .preload('unit')
      .preload('user', (userQuery) => userQuery.select('id', 'fullName', 'email', 'phone'))
      .preload('replies', (query) => {
        query
          .preload('user', (userQuery) => userQuery.select('id', 'fullName', 'role'))
          .orderBy('createdAt', 'asc')
      })
      .firstOrFail()

    return ticket
  }

  /**
   * Change status and/or priority
   */
  async update({ auth, params, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const ticket = await scopeToUser(Ticket.query(), user).where('id', params.id).firstOrFail()
    const payload = await request.validateUsing(updateTicketValidator)

    ticket.merge(payload)
    await ticket.save()
    return ticket
  }

  /**
   * Add a reply to the ticket, optionally changing its status
   */
  async reply({ auth, params, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const ticket = await scopeToUser(Ticket.query(), user).where('id', params.id).firstOrFail()
    const payload = await request.validateUsing(replyTicketValidator)

    const reply = new TicketReply()
    reply.ticketId = ticket.id
    reply.userId = user.id
    reply.content = payload.content
    reply.attachment = payload.attachment || null
    await reply.save()

    const statusChanged = !!payload.status && payload.status !== ticket.status
    if (payload.status) {
      ticket.status = payload.status
    }
    // Bump updatedAt so the ticket surfaces as recently active
    ticket.updatedAt = DateTime.now()
    await ticket.save()

    // Notify the resident; don't fail the reply if the email can't be sent
    const resident = await User.find(ticket.userId)
    if (resident) {
      mail
        .send((message) => {
          message
            .to(resident.email)
            .subject(`Nueva respuesta a tu PQR #${ticket.id}`)
            .htmlView('emails/ticket_reply', {
              user: resident,
              ticket,
              responderLabel: RESPONDER_LABELS[user.role] ?? 'El personal del conjunto',
              statusLabel: statusChanged
                ? (STATUS_LABELS[ticket.status ?? ''] ?? ticket.status)
                : null,
            })
        })
        .catch((error) => {
          console.error('Error sending ticket reply email:', error)
        })
    }

    await reply.load('user', (userQuery) => userQuery.select('id', 'fullName', 'role'))
    return reply
  }
}
