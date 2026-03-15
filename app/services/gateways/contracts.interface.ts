export type ChargePayload = {
  amount: number
  clientName: string
  clientEmail: string
  cardNumber: string
  cvv: string
  idempotencyKey?: string
}

export type ChargeSuccess = {
  externalId: string
}

export type GatewayError = {
  message: string
}

export interface PaymentGateway {
  gatewayName: string
  charge(payload: ChargePayload): Promise<ChargeSuccess>
  refund(externalId: string): Promise<void>
}
