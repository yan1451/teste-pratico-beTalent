import { PrismaClient } from '@prisma/client'
import env from '#start/env'
import { createMariaDbAdapter } from '../../prisma/adapter.js'

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
}

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: createMariaDbAdapter(env.get('DATABASE_URL')),
    log: ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
