import { TicketSchema } from '#database/schema'
import Unit from '#models/unit'
import User from '#models/user'
import TicketReply from '#models/ticket_reply'
import { belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

export default class Ticket extends TicketSchema {
  /**
   * JSON column: depending on the driver it comes back already parsed or as
   * a raw string, so always serialize it as an array.
   */
  @column({
    serialize: (value: unknown) => (typeof value === 'string' ? JSON.parse(value) : (value ?? [])),
  })
  declare owners: string | null

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Unit)
  declare unit: BelongsTo<typeof Unit>

  @hasMany(() => TicketReply)
  declare replies: HasMany<typeof TicketReply>

  /**
   * Expose withCount('replies') as `repliesCount`; Lucid drops $extras on
   * serialize by default.
   */
  serializeExtras() {
    if (this.$extras.replies_count === undefined) return {}
    return { repliesCount: Number(this.$extras.replies_count) }
  }
}
