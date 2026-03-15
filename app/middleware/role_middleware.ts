import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { AuthUserPayload } from '#services/jwt_service'

export default class RoleMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: { roles?: AuthUserPayload['role'][] }) {
    const authUser = (ctx as HttpContext & { authUser?: AuthUserPayload }).authUser

    if (!authUser) {
      return ctx.response.unauthorized({ message: 'Usuário não autenticado' })
    }

    const allowedRoles = options.roles ?? []
    if (!allowedRoles.includes(authUser.role)) {
      return ctx.response.forbidden({ message: 'Sem permissão para esta ação' })
    }

    return next()
  }
}
