// src/app/api/meals/reformat-steps/route.ts
// Claude numbers and groups a recipe's preparation steps (recipe page → "Reformat steps").
import { NextResponse } from "next/server"
import { ApiError, parseBody, withFamily } from "@/lib/api"
import { anthropic, MODEL_SMART } from "@/lib/ai"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { z } from "zod"

const ReformattedStepsSchema = z.object({
  steps: z.array(z.string()),
})

const Input = z.object({ steps: z.array(z.string()).min(1, "steps array is required").max(200) })

export const POST = withFamily(async (req) => {
  const { steps } = await parseBody(req, Input)
  try {
    const response = await anthropic.messages.parse({
      model: MODEL_SMART,
      max_tokens: 2048,
      output_config: {
        format: zodOutputFormat(ReformattedStepsSchema),
      },
      system: `You are a recipe formatter. Reformat the provided preparation steps into a clean, structured format.

Rules:
- Number every instruction step: "1. Do this", "2. Do that"
- Where the recipe has distinct phases (e.g. dough + sauce + assembly, or marinade + grill + serve), insert a bold group header as its own array item before that phase — e.g. "**Make the dough**". Only add group headers when the recipe genuinely has multiple distinct phases; omit them for simple single-phase recipes.
- Where an ingredient quantity appears in a step, keep or add it in parentheses at the end of that step — e.g. "1. Add the flour and mix until smooth (250g flour)".
- Preserve all existing content — only restructure, number, and group. Do not add or remove any cooking instructions.`,
      messages: [{ role: "user", content: steps.join("\n") }],
    })

    if (!response.parsed_output) throw new ApiError(422, "INTERNAL", "Failed to reformat steps")
    return NextResponse.json({ steps: response.parsed_output.steps })
  } catch (err) {
    if (err instanceof ApiError) throw err
    console.error("[POST /api/meals/reformat-steps]", err)
    throw new ApiError(500, "INTERNAL", "Failed to reformat steps")
  }
})
