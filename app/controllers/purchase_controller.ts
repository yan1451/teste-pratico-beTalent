import type { HttpContext } from '@adonisjs/core/http'
import PaymentService from '#services/payment_service'
import { purchaseValidator } from '#validators/user'

export default class PurchaseController {
  private paymentService = new PaymentService()

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(purchaseValidator)

    try {
      const transaction = await this.paymentService.purchase(payload)
      return response.created(transaction)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao processar compra'
      return response.badRequest({ message })
    }
  }
}
