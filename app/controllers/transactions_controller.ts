import type { HttpContext } from '@adonisjs/core/http'
import prisma from '#services/prisma_service'
import RefundService from '#services/refund_service'

export default class TransactionsController {
  private refundService = new RefundService()

  async index({ response }: HttpContext) {
    const transactions = await prisma.transaction.findMany({
      include: {
        client: true,
        gateway: true,
        transactionProducts: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return response.ok(transactions)
  }

  async show({ params, response }: HttpContext) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: Number(params.id) },
      include: {
        client: true,
        gateway: true,
        transactionProducts: {
          include: { product: true },
        },
      },
    })

    if (!transaction) {
      return response.notFound({ message: 'Compra não encontrada' })
    }
    return response.ok(transaction)
  }

  async refund({ params, response }: HttpContext) {
    try {
      const transaction = await this.refundService.refund(Number(params.id))
      return response.ok(transaction)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao reembolsar compra'
      return response.badRequest({ message })
    }
  }
}
