import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import Ticket from '#models/ticket'
import Enrollment from '#models/enrollment'
import TicketReply from '#models/ticket_reply'
import { createTicketValidator, replyTicketValidator } from '#validators/user/ticket'

export default class TicketsController {
  /**
   * Display a list of resource
   */
  async index({ auth, request }: HttpContext) {
    const page = Number(request.input('page', 1))
    const perPage = Number(request.input('perPage', 20))
    const q = request.input('q', '')
    const user = auth.getUserOrFail()
    const tickets = await Ticket.query()
      .if(q, (query) => {
        query.where('name', 'like', `%${q}%`)
      })
      .where('userId', user.id)
      .preload('unit')
      .withCount('replies')
      .orderBy('updatedAt', 'desc')
      .paginate(page, perPage)

    return tickets
  }

  /**
   * Handle form submission for the create action
   */
  async store({ auth, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const payload = await request.validateUsing(createTicketValidator)
    // validate ownership on unit
    await Enrollment.query()
      .where('unitId', payload.unitId)
      .andWhere('userId', user.id)
      .firstOrFail()
    const ticket = new Ticket()
    ticket.userId = user.id
    ticket.unitId = payload.unitId
    ticket.name = payload.name
    ticket.owners = JSON.stringify(payload.owners)
    ticket.content = payload.content
    ticket.attachment = payload.attachment ?? null
    ticket.status = 'open'

    await ticket.save()
    return ticket
  }

  /**
   * Show individual record
   */
  async show({ auth, params }: HttpContext) {
    const user = auth.getUserOrFail()
    const ticket = await Ticket.query()
      .where('id', params.id)
      .andWhere('user_id', user.id)
      .preload('unit')
      .preload('replies', (query) => {
        query
          .preload('user', (userQuery) => userQuery.select('id', 'fullName', 'role'))
          .orderBy('createdAt', 'asc')
      })
      .firstOrFail()

    return ticket
  }

  /**
   * Add a reply from the resident to their own ticket
   */
  async reply({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const ticket = await Ticket.query()
      .where('id', params.id)
      .andWhere('user_id', user.id)
      .firstOrFail()

    if (ticket.status === 'close') {
      return response.badRequest({ message: 'Este PQR está cerrado y ya no admite respuestas.' })
    }
    if (ticket.status === 'rejected') {
      return response.badRequest({ message: 'Este PQR fue rechazado y ya no admite respuestas.' })
    }

    const payload = await request.validateUsing(replyTicketValidator)

    const reply = new TicketReply()
    reply.ticketId = ticket.id
    reply.userId = user.id
    reply.content = payload.content
    reply.attachment = payload.attachment || null
    await reply.save()

    // Bump updatedAt so the ticket surfaces as recently active in the staff inbox
    ticket.updatedAt = DateTime.now()
    await ticket.save()

    await reply.load('user', (userQuery) => userQuery.select('id', 'fullName', 'role'))
    return reply
  }
}
