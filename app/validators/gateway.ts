import vine from '@vinejs/vine'

export const toggleGatewayValidator = vine.compile(
  vine.object({
    isActive: vine.boolean(),
  })
)

export const updateGatewayPriorityValidator = vine.compile(
  vine.object({
    priority: vine.number().positive(),
  })
)
