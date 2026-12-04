// src/lib/ai.ts
// One place for the app's direct Anthropic calls: a shared client and the model names.
// Override per deployment with AI_MODEL_FAST / AI_MODEL_SMART (e.g. to try a newer model)
// without a code change. The in-app assistant runs separately over OpenRouter (src/lib/assistant).
import Anthropic from "@anthropic-ai/sdk"

export const anthropic = new Anthropic()

/** Quick structured jobs: shopping list merge, categories, splitting thoughts */
export const MODEL_FAST = process.env.AI_MODEL_FAST || "claude-haiku-4-5-20251001"
/** Careful text understanding: recipe import and step reformatting */
export const MODEL_SMART = process.env.AI_MODEL_SMART || "claude-opus-4-6"

export { Anthropic }
