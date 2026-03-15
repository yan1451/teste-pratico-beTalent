import type { HttpContext } from '@adonisjs/core/http'
import prisma from '#services/prisma_service'
import { createProductValidator, updateProductValidator } from '#validators/product'

export default class ProductsController {
  async index({ response }: HttpContext) {
    const products = await prisma.product.findMany({ orderBy: { id: 'asc' } })
    return response.ok(products)
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createProductValidator)
    const product = await prisma.product.create({ data: payload })
    return response.created(product)
  }

  async show({ params, response }: HttpContext) {
    const product = await prisma.product.findUnique({ where: { id: Number(params.id) } })
    if (!product) return response.notFound({ message: 'Produto não encontrado' })
    return response.ok(product)
  }

  async update({ params, request, response }: HttpContext) {
    const id = Number(params.id)
    const payload = await request.validateUsing(updateProductValidator)

    const exists = await prisma.product.findUnique({ where: { id } })
    if (!exists) return response.notFound({ message: 'Produto não encontrado' })

    const product = await prisma.product.update({ where: { id }, data: payload })
    return response.ok(product)
  }

  async destroy({ params, response }: HttpContext) {
    const id = Number(params.id)
    const exists = await prisma.product.findUnique({ where: { id } })
    if (!exists) return response.notFound({ message: 'Produto não encontrado' })

    await prisma.product.delete({ where: { id } })
    return response.noContent()
  }
}
