import { PrismaMariaDb } from '@prisma/adapter-mariadb'

export function createMariaDbAdapter(databaseUrl: string) {
  const url = new URL(databaseUrl)
  const database = url.pathname.replace(/^\//, '')

  if (!database) {
    throw new Error('DATABASE_URL sem nome do banco')
  }

  return new PrismaMariaDb({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
  })
}
