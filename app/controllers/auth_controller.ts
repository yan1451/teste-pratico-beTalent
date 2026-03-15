import type { HttpContext } from '@adonisjs/core/http'
import bcrypt from 'bcryptjs'
import prisma from '#services/prisma_service'
import { loginValidator } from '#validators/user'
import { signToken } from '#services/jwt_service'

export default class AuthController {
  async login({ request, response }: HttpContext) {
    const payload = await request.validateUsing(loginValidator)

    const user = await prisma.user.findUnique({ where: { email: payload.email } })
    if (!user) {
      return response.unauthorized({ message: 'Credenciais inválidas' })
    }

    const isValidPassword = await bcrypt.compare(payload.password, user.password)
    if (!isValidPassword) {
      return response.unauthorized({ message: 'Credenciais inválidas' })
    }

    const token = signToken({
      id: user.id,
      role: user.role,
      email: user.email,
    })

    return response.ok({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    })
  }
}
