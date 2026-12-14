import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import env from '#start/env'

/**
 * Bloquea todas las peticiones con un 423 cuando SERVICE_SUSPENDED=true.
 * No se usa 503: DigitalOcean App Platform reemplaza el cuerpo de las respuestas 5xx
 * con su propia página de error y el frontend no recibiría el JSON.
 * El frontend detecta el código SERVICE_SUSPENDED y muestra la pantalla de suspensión.
 */
export default class ServiceSuspensionMiddleware {
  handle(ctx: HttpContext, next: NextFn) {
    if (!env.get('SERVICE_SUSPENDED', false)) {
      return next()
    }

    return ctx.response.status(423).send({
      code: 'SERVICE_SUSPENDED',
      message: 'El servicio se encuentra suspendido temporalmente.',
    })
  }
}
