import type { HttpContext } from '@adonisjs/core/http'
import prisma from '#services/prisma_service'
import { toggleGatewayValidator, updateGatewayPriorityValidator } from '#validators/gateway'

export default class GatewaysController {
  async index({ response }: HttpContext) {
    const gateways = await prisma.gateway.findMany({ orderBy: { priority: 'asc' } })
    return response.ok(gateways)
  }

  async updateStatus({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(toggleGatewayValidator)
    const id = Number(params.id)

    const gateway = await prisma.gateway.findUnique({ where: { id } })
    if (!gateway) return response.notFound({ message: 'Gateway não encontrado' })

    const updated = await prisma.gateway.update({
      where: { id },
      data: { isActive: payload.isActive },
    })

    return response.ok(updated)
  }

  async updatePriority({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(updateGatewayPriorityValidator)
    const id = Number(params.id)

    const gateway = await prisma.gateway.findUnique({ where: { id } })
    if (!gateway) return response.notFound({ message: 'Gateway não encontrado' })

    const target = await prisma.gateway.findFirst({
      where: { priority: payload.priority },
    })

    if (target && target.id !== id) {
      await prisma.gateway.update({
        where: { id: target.id },
        data: { priority: gateway.priority },
      })
    }

    const updated = await prisma.gateway.update({
      where: { id },
      data: { priority: payload.priority },
    })

    return response.ok(updated)
  }
}
