import axios from 'axios'
import env from '#start/env'
import type {
  ChargePayload,
  ChargeSuccess,
  PaymentGateway,
} from '#services/gateways/contracts.interface'

type Gateway1TokenCache = {
  token: string
  fetchedAt: number
}

export default class Gateway1Service implements PaymentGateway {
  gatewayName = 'GATEWAY_1'
  private static tokenCache: Gateway1TokenCache | null = null

  private async getToken(): Promise<string> {
    const ttlMs = 10 * 60 * 1000
    if (Gateway1Service.tokenCache && Date.now() - Gateway1Service.tokenCache.fetchedAt < ttlMs) {
      return Gateway1Service.tokenCache.token
    }

    const response = await axios.post(`${env.get('GATEWAY_1_URL')}/login`, {
      email: env.get('GATEWAY_1_EMAIL'),
      token: env.get('GATEWAY_1_TOKEN'),
    })

    const token = response.data?.token as string
    Gateway1Service.tokenCache = { token, fetchedAt: Date.now() }
    return token
  }

  async charge(payload: ChargePayload): Promise<ChargeSuccess> {
    const token = await this.getToken()
    const response = await axios.post(
      `${env.get('GATEWAY_1_URL')}/transactions`,
      {
        amount: payload.amount,
        name: payload.clientName,
        email: payload.clientEmail,
        cardNumber: payload.cardNumber,
        cvv: payload.cvv,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          ...(payload.idempotencyKey ? { 'Idempotency-Key': payload.idempotencyKey } : {}),
        },
      }
    )

    const externalId = String(response.data?.id ?? response.data?.external_id ?? '')
    if (!externalId) {
      throw new Error('Gateway 1 não retornou id de transação')
    }
    return { externalId }
  }

  async refund(externalId: string): Promise<void> {
    const token = await this.getToken()
    await axios.post(
      `${env.get('GATEWAY_1_URL')}/transactions/${externalId}/charge_back`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
  }
}
