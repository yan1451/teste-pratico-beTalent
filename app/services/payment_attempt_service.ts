type TryGatewayInput<TGateway, TResult> = {
  gateways: TGateway[]
  charge: (gateway: TGateway) => Promise<TResult>
  maxRetriesPerGateway?: number
  baseRetryDelayMs?: number
  shouldRetry?: (error: unknown, gateway: TGateway, attempt: number) => boolean
}

export async function tryGatewaysInOrder<TGateway, TResult>({
  gateways,
  charge,
  maxRetriesPerGateway = 1,
  baseRetryDelayMs = 200,
  shouldRetry = () => false,
}: TryGatewayInput<TGateway, TResult>) {
  let lastError: Error | null = null

  for (const gateway of gateways) {
    let attempt = 0
    while (attempt <= maxRetriesPerGateway) {
      try {
        const result = await charge(gateway)
        return result
      } catch (error) {
        attempt += 1
        lastError = error instanceof Error ? error : new Error('Falha no gateway')

        const canRetry = attempt <= maxRetriesPerGateway && shouldRetry(error, gateway, attempt)
        if (!canRetry) {
          break
        }

        await sleep(baseRetryDelayMs * 2 ** (attempt - 1))
      }
    }
  }

  throw lastError ?? new Error('Nenhum gateway disponível')
}

function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}
