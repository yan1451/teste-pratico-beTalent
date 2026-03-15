import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { verifyToken, type AuthUserPayload } from '#services/jwt_service'

/**
 * Auth middleware is used authenticate HTTP requests and deny
 * access to unauthenticated users.
 */
export default class AuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const header = ctx.request.header('authorization')
    const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : null

    if (!token) {
      return ctx.response.unauthorized({ message: 'Token não informado' })
    }

    try {
      const payload = verifyToken(token)
      ;(ctx as HttpContext & { authUser: AuthUserPayload }).authUser = payload
    } catch {
      return ctx.response.unauthorized({ message: 'Token inválido' })
    }

    return next()
  }
}
