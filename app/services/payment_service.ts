import prisma from '#services/prisma_service'
import type { PaymentGateway } from '#services/gateways/contracts.interface'
import { getGatewayByName } from '#services/gateways/gateway_registry_service'
import { tryGatewaysInOrder } from '#services/payment_attempt_service'
import axios from 'axios'
import { randomUUID } from 'node:crypto'

type PurchaseItem = {
  productId: number
  quantity: number
}

type PurchaseInput = {
  client: {
    name: string
    email: string
  }
  cardNumber: string
  cvv: string
  items: PurchaseItem[]
}

export default class PaymentService {
  constructor(
    private readonly gatewayFactory: (name: string) => PaymentGateway | null = getGatewayByName
  ) {}

  async purchase(input: PurchaseInput) {
    const products = await prisma.product.findMany({
      where: {
        id: {
          in: input.items.map((item) => item.productId),
        },
      },
    })

    if (products.length !== input.items.length) {
      throw new Error('Produto inválido informado na compra')
    }

    const amount = input.items.reduce((total, item) => {
      const product = products.find((productItem) => productItem.id === item.productId)
      if (!product) {
        return total
      }
      return total + product.amount * item.quantity
    }, 0)

    const client = await prisma.client.upsert({
      where: {
        email_name: {
          email: input.client.email,
          name: input.client.name,
        },
      },
      update: {},
      create: {
        name: input.client.name,
        email: input.client.email,
      },
    })

    const availableGateways = await prisma.gateway.findMany({
      where: { isActive: true },
      orderBy: { priority: 'asc' },
    })
    const idempotencyByGateway = new Map<number, string>()

    let lastError = 'Nenhum gateway ativo encontrado'
    try {
      const successfulPayment = await tryGatewaysInOrder({
        gateways: availableGateways,
        maxRetriesPerGateway: 1,
        baseRetryDelayMs: 250,
        shouldRetry: (error) => this.isTransientGatewayError(error),
        charge: async (gatewayModel) => {
          const gateway = this.gatewayFactory(gatewayModel.name)
          if (!gateway) {
            throw new Error('Gateway não implementado')
          }

          const idempotencyKey =
            idempotencyByGateway.get(gatewayModel.id) ??
            `purchase:${gatewayModel.name}:${randomUUID()}`
          idempotencyByGateway.set(gatewayModel.id, idempotencyKey)

          const chargeResult = await gateway.charge({
            amount,
            clientName: client.name,
            clientEmail: client.email,
            cardNumber: input.cardNumber,
            cvv: input.cvv,
            idempotencyKey,
          })

          return { gatewayModel, chargeResult }
        },
      })

      const transaction = await prisma.transaction.create({
        data: {
          clientId: client.id,
          gatewayId: successfulPayment.gatewayModel.id,
          externalId: successfulPayment.chargeResult.externalId,
          status: 'SUCCESS',
          amount,
          cardLastNumbers: input.cardNumber.slice(-4),
          transactionProducts: {
            create: input.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          transactionProducts: true,
          gateway: true,
          client: true,
        },
      })

      return transaction
    } catch (error) {
      lastError = error instanceof Error ? error.message : lastError
    }

    await prisma.transaction.create({
      data: {
        clientId: client.id,
        status: 'FAILED',
        amount,
        cardLastNumbers: input.cardNumber.slice(-4),
        transactionProducts: {
          create: input.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
      },
    })

    throw new Error(`Pagamento recusado em todos os gateways: ${lastError}`)
  }

  private isTransientGatewayError(error: unknown) {
    if (!axios.isAxiosError(error)) {
      return false
    }

    const status = error.response?.status
    if (status && (status >= 500 || status === 429)) {
      return true
    }

    const transientCodes = new Set([
      'ECONNABORTED',
      'ETIMEDOUT',
      'ECONNRESET',
      'ENOTFOUND',
      'EAI_AGAIN',
      'ECONNREFUSED',
    ])

    return transientCodes.has(error.code ?? '')
  }
}
