// src/app/api/personal-todos/route.ts
// Private todo list of the signed-in user. Scoped by userId, never by family.
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { parseBody, withUser } from "@/lib/api"
import { captureThoughts } from "@/lib/personalTodos"

export const GET = withUser(async (request, { userId }) => {
  const includeDone = new URL(request.url).searchParams.get("includeDone") === "true"
  const todos = await prisma.personalTodo.findMany({
    where: { userId, ...(includeDone ? {} : { done: false }) },
    orderBy: [{ createdAt: "desc" }],
  })
  return NextResponse.json({ todos })
})

const Capture = z.object({
  text: z.string().trim().min(1, "text required").max(5000, "Text too long"),
})

// Body: { text } — a free-text brain dump, split and categorised by Claude.
export const POST = withUser(async (request, { userId }) => {
  const { text } = await parseBody(request, Capture)
  const todos = await captureThoughts(userId, text)
  return NextResponse.json({ todos }, { status: 201 })
})
