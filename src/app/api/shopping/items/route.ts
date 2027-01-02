// src/app/api/shopping/items/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { badRequest, optionalText, parseBody, text, withFamily } from "@/lib/api"
import { categorizeShoppingItem } from "@/lib/shoppingCategorize"
import { shoppingTagList } from "@/lib/shoppingTags"
import { getRememberedTags, mergeTags, rememberTags } from "@/lib/shoppingTagMemory"

export const GET = withFamily(async (_req, { familyId }) => {
  const items = await prisma.shoppingItem.findMany({
    where: { familyId },
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  })
  return NextResponse.json({ items })
})

const AddItem = z.object({
  name: text(200),
  quantity: z.string().max(100).optional(),
  note: optionalText(300),
  categoryId: z.string().nullish(),
  tags: shoppingTagList.optional(),
})

export const POST = withFamily(async (request, { familyId }) => {
  const { name, quantity, note, categoryId, tags } = await parseBody(request, AddItem)

  // Validate categoryId belongs to this family
  if (categoryId) {
    const cat = await prisma.shoppingCategory.findFirst({ where: { id: categoryId, familyId } })
    if (!cat) throw badRequest("Invalid category")
  }

  const resolvedCategoryId = categoryId || (await categorizeShoppingItem(familyId, name))
  const remembered = await getRememberedTags(familyId, [name])
  const resolvedTags = mergeTags(tags, remembered.get(name.toLowerCase()))

  const item = await prisma.shoppingItem.create({
    data: {
      familyId,
      name,
      quantity: quantity?.trim() || null,
      note,
      categoryId: resolvedCategoryId,
      tags: resolvedTags,
    },
    include: { category: true },
  })

  // Upsert memory: remember this item name → category mapping
  if (categoryId) {
    await prisma.shoppingItemMemory.upsert({
      where: { familyId_itemName: { familyId, itemName: name.toLowerCase() } },
      update: { categoryId },
      create: { familyId, itemName: name.toLowerCase(), categoryId },
    })
  }

  // Tags given explicitly (e.g. added under a tag filter) are remembered for next time
  if (tags?.length) await rememberTags(familyId, name, resolvedTags)

  return NextResponse.json(item, { status: 201 })
})

export const DELETE = withFamily(async (_req, { familyId }) => {
  await prisma.shoppingItem.deleteMany({ where: { familyId } })
  return NextResponse.json({ ok: true })
})
