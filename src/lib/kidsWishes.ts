// src/lib/kidsWishes.ts
// "Wunschbilder": a parent writes what should be on a colouring picture, Claude turns that into a
// description, an image model (OpenRouter) draws it, and the child sees it only once a parent has approved it. Only parents ever reach the AI.
import { anthropic, MODEL_FAST } from "@/lib/ai"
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

const DESCRIBE = `A parent wrote what a colouring picture for a five-year-old should show. Describe that picture in English in one to three sentences, for an illustrator: who or what is seen, what they are doing, and two or three big simple things around them. Keep to the wish; add only what makes the scene clear. Friendly and suitable for a small child. Describe shapes, never colours. No names of people, no writing in the picture. Reply with the description only.`

/** The wish as an English scene: image models paint a German one into the picture as its title */
async function describeScene(wish: string): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: MODEL_FAST, max_tokens: 300, system: DESCRIBE, messages: [{ role: "user", content: wish }],
    })
    const text = response.content.map((c) => (c.type === "text" ? c.text : "")).join("").trim()
    if (text) return text
  } catch (err) {
    console.error("[kids/wishes] describing the wish failed, using it as it is:", err)
  }
  return wish
}

/** Says what should be there: image models like to draw what a "no …" names */
export const wishPrompt = (scene: string) => `${scene.replace(/["„“”\s]+/g, " ").trim()}

Line drawing for a young child to colour in, cute and friendly picture-book style. The main subject is large and fills most of the picture. Bold, even black outlines of one single width on pure white paper; every shape is completely closed and white inside, including hair, ears, noses, shoes, wheels and clothes; large areas and few details. The white paper fills the whole image. A wordless picture.`

export async function drawWish(wish: string, childName: string): Promise<Buffer> {
  const scene = await describeScene(withoutName(wish, childName))
  try {
    return await drawPicture(wishPrompt(scene), ASPECT_RATIO)
  } catch (err) {
    if (!(err instanceof OpenRouterError)) throw err
    throw new ApiError(err.code === "NOT_CONFIGURED" ? 503 : 502, "UNAVAILABLE", err.message, { reason: err.code })
  }
}
