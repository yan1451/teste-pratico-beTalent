import type { HttpContext } from '@adonisjs/core/http'
import prisma from '#services/prisma_service'

export default class ClientsController {
  async index({ response }: HttpContext) {
    const clients = await prisma.client.findMany({
      orderBy: { id: 'asc' },
    })
    return response.ok(clients)
  }

  async show({ params, response }: HttpContext) {
    const client = await prisma.client.findUnique({
      where: { id: Number(params.id) },
      include: {
        transactions: {
          include: {
            gateway: true,
            transactionProducts: {
              include: {
                product: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!client) {
      return response.notFound({ message: 'Cliente não encontrado' })
    }

    return response.ok(client)
  }
}
