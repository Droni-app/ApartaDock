import vine from '@vinejs/vine'

const status = vine.enum(['open', 'solved', 'pending', 'rejected', 'accepted', 'close'])

export const updateTicketValidator = vine.create({
  status: status.clone().optional(),
  priority: vine.enum(['low', 'medium', 'high', 'critical']).nullable().optional(),
})

export const replyTicketValidator = vine.create({
  content: vine.string().trim().minLength(1),
  attachment: vine.string().trim().nullable().optional(),
  status: status.clone().optional(),
})
