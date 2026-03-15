/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| The `Env.create` method creates an instance of the Env service. The
| service validates the environment variables and also cast values
| to JavaScript data types.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  // App
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),
  JWT_SECRET: Env.schema.secret(),
  JWT_EXPIRES_IN: Env.schema.string(),

  // Database
  DATABASE_URL: Env.schema.string(),

  // Gateway 1
  GATEWAY_1_URL: Env.schema.string({ format: 'url', tld: false }),
  GATEWAY_1_EMAIL: Env.schema.string({ format: 'email' }),

  // Gateway 2
  GATEWAY_2_URL: Env.schema.string({ format: 'url', tld: false }),
  GATEWAY_2_AUTH_TOKEN: Env.schema.string(),
  GATEWAY_2_AUTH_SECRET: Env.schema.string(),
})
