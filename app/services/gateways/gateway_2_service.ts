import axios from 'axios'
import env from '#start/env'
import type {
  ChargePayload,
  ChargeSuccess,
  PaymentGateway,
} from '#services/gateways/contracts.interface'

export default class Gateway2Service implements PaymentGateway {
  gatewayName = 'GATEWAY_2'

  private getHeaders(idempotencyKey?: string) {
    return {
      'Gateway-Auth-Token': env.get('GATEWAY_2_AUTH_TOKEN'),
      'Gateway-Auth-Secret': env.get('GATEWAY_2_AUTH_SECRET'),
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    }
  }

  async charge(payload: ChargePayload): Promise<ChargeSuccess> {
    const response = await axios.post(
      `${env.get('GATEWAY_2_URL')}/transacoes`,
      {
        valor: payload.amount,
        nome: payload.clientName,
        email: payload.clientEmail,
        numeroCartao: payload.cardNumber,
        cvv: payload.cvv,
      },
      {
        headers: this.getHeaders(payload.idempotencyKey),
      }
    )

    const externalId = String(response.data?.id ?? response.data?.external_id ?? '')
    if (!externalId) {
      throw new Error('Gateway 2 não retornou id de transação')
    }
    return { externalId }
  }

  async refund(externalId: string): Promise<void> {
    await axios.post(
      `${env.get('GATEWAY_2_URL')}/transacoes/reembolso`,
      { id: externalId },
      {
        headers: this.getHeaders(),
      }
    )
  }
}
