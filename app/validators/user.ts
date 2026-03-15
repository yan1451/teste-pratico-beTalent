import vine from '@vinejs/vine'

export const createUserValidator = vine.compile(
  vine.object({
    email: vine.string().email().trim(),
    password: vine.string().minLength(6),
    role: vine.enum(['ADMIN', 'MANAGER', 'FINANCE', 'USER']),
  })
)

export const updateUserValidator = vine.compile(
  vine.object({
    email: vine.string().email().trim().optional(),
    password: vine.string().minLength(6).optional(),
    role: vine.enum(['ADMIN', 'MANAGER', 'FINANCE', 'USER']).optional(),
  })
)

export const loginValidator = vine.compile(
  vine.object({
    email: vine.string().email().trim(),
    password: vine.string().minLength(6),
  })
)

export const purchaseValidator = vine.compile(
  vine.object({
    client: vine.object({
      name: vine.string().trim().minLength(2),
      email: vine.string().email().trim(),
    }),
    cardNumber: vine.string().fixedLength(16),
    cvv: vine.string().fixedLength(3),
    items: vine
      .array(
        vine.object({
          productId: vine.number().positive(),
          quantity: vine.number().positive(),
        })
      )
      .minLength(1),
  })
)
