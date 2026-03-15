import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { verifyToken, type AuthUserPayload } from '#services/jwt_service'

/**
 * Silent auth middleware can be used as a global middleware to silent check
 * if the user is logged-in or not.
 *
 * The request continues as usual, even when the user is not logged-in.
 */
export default class SilentAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const header = ctx.request.header('authorization')
    const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : null

    if (token) {
      try {
        const payload = verifyToken(token)
        ;(ctx as HttpContext & { authUser: AuthUserPayload }).authUser = payload
      } catch {
        // Silent middleware must not throw for invalid token.
      }
    }

    return next()
  }
}
