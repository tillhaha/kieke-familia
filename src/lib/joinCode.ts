// src/lib/joinCode.ts
// 10-digit family join codes (onboarding → "Join a family").
import type { Prisma, PrismaClient } from "@prisma/client"

const randomCode = () => Math.floor(Math.random() * 9000000000 + 1000000000).toString()

/** A join code no other family uses (works inside a transaction too) */
export async function uniqueJoinCode(db: PrismaClient | Prisma.TransactionClient): Promise<string> {
  let code = randomCode()
  for (let i = 0; i < 10; i++) {
    if (!(await db.family.findUnique({ where: { joinCode: code }, select: { id: true } }))) break
    code = randomCode()
  }
  return code
}
