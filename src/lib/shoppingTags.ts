// src/lib/shoppingTags.ts
// Fixed set of tags that can be put on shopping items (e.g. which shop to buy them at)
import { z } from "zod"
export const SHOPPING_TAGS = ["Drogerie", "Asia"] as const
export type ShoppingTag = (typeof SHOPPING_TAGS)[number]

export function isShoppingTagList(value: unknown): value is ShoppingTag[] {
  return Array.isArray(value) && value.every((v) => (SHOPPING_TAGS as readonly unknown[]).includes(v))
}

/** zod schema for a tag list in request bodies */
export const shoppingTagList = z.array(z.enum(SHOPPING_TAGS), "Invalid tags")
