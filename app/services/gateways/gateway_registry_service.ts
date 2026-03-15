import Gateway1Service from '#services/gateways/gateway_1_service'
import Gateway2Service from '#services/gateways/gateway_2_service'
import type { PaymentGateway } from '#services/gateways/contracts.interface'

const gateways: PaymentGateway[] = [new Gateway1Service(), new Gateway2Service()]

export function getGatewayByName(name: string): PaymentGateway | null {
  return gateways.find((gateway) => gateway.gatewayName === name) ?? null
}
