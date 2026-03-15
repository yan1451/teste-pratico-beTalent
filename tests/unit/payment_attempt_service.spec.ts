import { test } from '@japa/runner'
import { tryGatewaysInOrder } from '#services/payment_attempt_service'

test.group('payment attempt service', () => {
  test('deve retornar sucesso do primeiro gateway válido', async ({ assert }) => {
    const gateways = ['g1', 'g2']

    const result = await tryGatewaysInOrder({
      gateways,
      charge: async (gateway) => {
        if (gateway === 'g1') {
          throw new Error('falhou')
        }
        return 'ok-g2'
      },
    })

    assert.equal(result, 'ok-g2')
  })

  test('deve lançar erro após falha em todos os gateways', async ({ assert }) => {
    const gateways = ['g1', 'g2']

    await assert.rejects(async () => {
      await tryGatewaysInOrder({
        gateways,
        charge: async () => {
          throw new Error('erro-final')
        },
      })
    }, 'erro-final')
  })

  test('deve fazer retry no mesmo gateway para erro transiente', async ({ assert }) => {
    let attempts = 0

    const result = await tryGatewaysInOrder({
      gateways: ['g1'],
      maxRetriesPerGateway: 1,
      baseRetryDelayMs: 1,
      shouldRetry: () => true,
      charge: async () => {
        attempts += 1
        if (attempts === 1) {
          throw new Error('timeout')
        }
        return 'ok-g1'
      },
    })

    assert.equal(result, 'ok-g1')
    assert.equal(attempts, 2)
  })

  test('não deve retry para erro não transiente', async ({ assert }) => {
    let attempts = 0

    await assert.rejects(async () => {
      await tryGatewaysInOrder({
        gateways: ['g1'],
        maxRetriesPerGateway: 2,
        shouldRetry: () => false,
        charge: async () => {
          attempts += 1
          throw new Error('cartão inválido')
        },
      })
    }, 'cartão inválido')

    assert.equal(attempts, 1)
  })
})
