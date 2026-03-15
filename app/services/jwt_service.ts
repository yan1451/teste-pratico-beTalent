import env from '#start/env'
import jwt from 'jsonwebtoken'

export type AuthUserPayload = {
  id: number
  role: 'ADMIN' | 'MANAGER' | 'FINANCE' | 'USER'
  email: string
}

export function signToken(payload: AuthUserPayload): string {
  return jwt.sign(payload, env.get('JWT_SECRET').release(), {
    expiresIn: env.get('JWT_EXPIRES_IN') as jwt.SignOptions['expiresIn'],
  })
}

export function verifyToken(token: string): AuthUserPayload {
  return jwt.verify(token, env.get('JWT_SECRET').release()) as AuthUserPayload
}
