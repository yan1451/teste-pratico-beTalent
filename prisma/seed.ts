import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import { createMariaDbAdapter } from './adapter.js'

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  throw new Error('DATABASE_URL não definido')
}

const prisma = new PrismaClient({
  adapter: createMariaDbAdapter(databaseUrl),
})

async function main() {
  const adminPassword = await bcrypt.hash('123456', 10)

  await prisma.user.upsert({
    where: { email: 'admin@betalent.local' },
    update: {},
    create: {
      email: 'admin@betalent.local',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  await prisma.gateway.upsert({
    where: { name: 'GATEWAY_1' },
    update: { priority: 1, isActive: true },
    create: {
      name: 'GATEWAY_1',
      priority: 1,
      isActive: true,
    },
  })

  await prisma.gateway.upsert({
    where: { name: 'GATEWAY_2' },
    update: { priority: 2, isActive: true },
    create: {
      name: 'GATEWAY_2',
      priority: 2,
      isActive: true,
    },
  })

  await prisma.product.upsert({
    where: { name: 'Produto A' },
    update: { amount: 1000 },
    create: { name: 'Produto A', amount: 1000 },
  })

  await prisma.product.upsert({
    where: { name: 'Produto B' },
    update: { amount: 2500 },
    create: { name: 'Produto B', amount: 2500 },
  })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
