// src/app/api/shopping/items/[id]/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { badRequest, notFound, parseBody, text, withFamily } from "@/lib/api"
import { shoppingTagList, type ShoppingTag } from "@/lib/shoppingTags"
import { rememberTags } from "@/lib/shoppingTagMemory"

type Params = { id: string }

async function findItem(id: string, familyId: string) {
  const item = await prisma.shoppingItem.findFirst({ where: { id, familyId }, select: { id: true } })
  if (!item) throw notFound()
}

/** Only fields present in the body are changed; null / "" clears quantity, note and category */
const UpdateItem = z.object({
  name: text(200).optional(),
  quantity: z.string().max(100).nullish(),
  note: z.string().nullish(),
  categoryId: z.string().nullish(),
  tags: shoppingTagList.optional(),
})

export const PATCH = withFamily<Params>(async (request, { familyId, params: { id } }) => {
  await findItem(id, familyId)
  const { name, quantity, note, categoryId, tags } = await parseBody(request, UpdateItem)

  const updateData: { name?: string; quantity?: string | null; note?: string | null; categoryId?: string | null; tags?: ShoppingTag[] } = {}
  if (name !== undefined) updateData.name = name
  if (quantity !== undefined) updateData.quantity = quantity?.trim() || null
  if (note !== undefined) updateData.note = note?.trim().slice(0, 300) || null
  if (tags !== undefined) updateData.tags = [...new Set(tags)]
  if (categoryId !== undefined) updateData.categoryId = categoryId || null

  // Validate categoryId belongs to this family (only if provided)
  if (updateData.categoryId) {
    const cat = await prisma.shoppingCategory.findFirst({ where: { id: updateData.categoryId, familyId } })
    if (!cat) throw badRequest("Invalid category")
  }

  const updated = await prisma.shoppingItem.update({
    where: { id },
    data: updateData,
    include: { category: true },
  })

  // Overwrite the remembered category for this item name (only if category explicitly set).
  // Moving an item to "Other" forgets the mapping so it isn't re-applied next time.
  if (updateData.categoryId !== undefined) {
    const itemName = updated.name.toLowerCase()
    if (updateData.categoryId) {
      await prisma.shoppingItemMemory.upsert({
        where: { familyId_itemName: { familyId, itemName } },
        update: { categoryId: updateData.categoryId },
        create: { familyId, itemName, categoryId: updateData.categoryId },
      })
    } else {
      await prisma.shoppingItemMemory.deleteMany({ where: { familyId, itemName } })
    }
  }

  // Same for tags: an explicit tag change overwrites the remembered tags; removing all forgets them
  if (updateData.tags !== undefined) await rememberTags(familyId, updated.name, updateData.tags)

  return NextResponse.json(updated)
})

export const DELETE = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  await findItem(id, familyId)
  await prisma.shoppingItem.delete({ where: { id } })
  return NextResponse.json({ ok: true })
})
