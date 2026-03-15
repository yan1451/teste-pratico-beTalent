import type { HttpContext } from '@adonisjs/core/http'
import bcrypt from 'bcryptjs'
import prisma from '#services/prisma_service'
import { createUserValidator, updateUserValidator } from '#validators/user'

export default class UsersController {
  async index({ response }: HttpContext) {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })
    return response.ok(users)
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createUserValidator)

    const exists = await prisma.user.findUnique({ where: { email: payload.email } })
    if (exists) {
      return response.conflict({ message: 'E-mail já cadastrado' })
    }

    const password = await bcrypt.hash(payload.password, 10)
    const user = await prisma.user.create({
      data: {
        email: payload.email,
        password,
        role: payload.role,
      },
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })

    return response.created(user)
  }

  async show({ params, response }: HttpContext) {
    const user = await prisma.user.findUnique({
      where: { id: Number(params.id) },
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })

    if (!user) {
      return response.notFound({ message: 'Usuário não encontrado' })
    }
    return response.ok(user)
  }

  async update({ params, request, response }: HttpContext) {
    const id = Number(params.id)
    const payload = await request.validateUsing(updateUserValidator)

    const existing = await prisma.user.findUnique({ where: { id } })
    if (!existing) {
      return response.notFound({ message: 'Usuário não encontrado' })
    }

    const data: {
      email?: string
      password?: string
      role?: 'ADMIN' | 'MANAGER' | 'FINANCE' | 'USER'
    } = {}
    if (payload.email) data.email = payload.email
    if (payload.role) data.role = payload.role
    if (payload.password) {
      data.password = await bcrypt.hash(payload.password, 10)
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    })

    return response.ok(user)
  }

  async destroy({ params, response }: HttpContext) {
    const id = Number(params.id)
    const existing = await prisma.user.findUnique({ where: { id } })

    if (!existing) {
      return response.notFound({ message: 'Usuário não encontrado' })
    }

    await prisma.user.delete({ where: { id } })
    return response.noContent()
  }
}
