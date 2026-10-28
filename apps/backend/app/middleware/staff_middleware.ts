import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class StaffMiddleware {
  async handle({ auth, response }: HttpContext, next: NextFn) {
    const user = auth.getUserOrFail()

    if (!['admin', 'board', 'security'].includes(user.role)) {
      return response.forbidden({ message: 'No autorizado para este recurso.' })
    }

    return next()
  }
}
