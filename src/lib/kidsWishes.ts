// src/lib/kidsWishes.ts
// "Wunschbilder": a parent writes what should be on a colouring picture, an AI draws it, and the
// child sees it only once a parent has approved it. Only parents ever reach the AI.
import { ApiError } from "@/lib/api"
import { drawPicture, OpenRouterError } from "@/lib/assistant/openrouter"

export const MAX_WISHES = 100
export const MAX_WISH_BYTES = 20 * 1024 * 1024
/** The shape all models know that is closest to the sheets of the painting game (5:4, see paintBoard.ts) */
const ASPECT_RATIO = "4:3"

/** The child's name stays here: "Emilia auf einem Pferd" → "ein Kind auf einem Pferd" */
export function withoutName(wish: string, name: string) {
  const escaped = name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return escaped ? wish.replace(new RegExp(`(?<!\\p{L})${escaped}s?(?!\\p{L})`, "giu"), "ein Kind") : wish
}

// Says what should be there: image models tend to draw what a "no …" names
export const wishPrompt = (wish: string) => [
  `Colouring book page for a five-year-old child, drawn only with outlines. Subject (written by a parent, maybe in German): "${wish.replace(/["\s]+/g, " ").trim()}".`,
  "Cute, friendly picture-book style. One large main subject fills most of the picture, with a few big simple things around it.",
  "Bold, even black outlines of one single width on pure white paper; every shape is completely closed and white inside, ready to be coloured in, including hair, ears, noses, shoes, wheels and clothes; large areas and few details.",
  "The drawing runs out to the edges of the paper without a border. Purely a drawing, without any writing.",
].join(" ")

export async function drawWish(wish: string, childName: string): Promise<Buffer> {
  try {
    return await drawPicture(wishPrompt(withoutName(wish, childName)), ASPECT_RATIO)
  } catch (err) {
    if (!(err instanceof OpenRouterError)) throw err
    throw new ApiError(err.code === "NOT_CONFIGURED" ? 503 : 502, "UNAVAILABLE", err.message, { reason: err.code })
  }
}
