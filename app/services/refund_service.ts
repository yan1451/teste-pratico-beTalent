import prisma from '#services/prisma_service'
import { getGatewayByName } from '#services/gateways/gateway_registry_service'

export default class RefundService {
  async refund(transactionId: number) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { gateway: true },
    })

    if (!transaction) {
      throw new Error('Transação não encontrada')
    }

    if (!transaction.gateway || !transaction.externalId) {
      throw new Error('Transação não possui gateway válido para reembolso')
    }

    if (transaction.status !== 'SUCCESS') {
      throw new Error('Apenas transações aprovadas podem ser reembolsadas')
    }

    const gateway = getGatewayByName(transaction.gateway.name)
    if (!gateway) {
      throw new Error('Gateway não implementado para reembolso')
    }

    await gateway.refund(transaction.externalId)

    return prisma.transaction.update({
      where: { id: transaction.id },
      data: { status: 'REFUNDED' },
    })
  }
}
