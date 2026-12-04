import { describe, expect, it } from "vitest"
import { ChatMessage, pendingCalls, trimForRequest, type ChatMessage as CM } from "@/lib/assistant/messages"
import { z } from "zod"

const call = (id: string, name = "get_recipe") => ({ id, type: "function" as const, function: { name, arguments: "{}" } })
const many = Array.from({ length: 25 }, (_, i) => call(`c${i}`))
const convo: CM[] = [
  { role: "user", content: "alt" }, { role: "assistant", content: "ok" },
  { role: "user", content: "alle Rezepte" },
  { role: "assistant", content: null, tool_calls: many },
  ...many.map((c) => ({ role: "tool" as const, tool_call_id: c.id, content: "x" })),
  { role: "assistant", content: "fertig" },
]

describe("ChatMessage schema", () => {
  it("accepts an answer with 25 parallel tool calls (was capped at 20)", () => {
    expect(z.array(ChatMessage).safeParse(convo).success).toBe(true)
  })
  it("rejects more than 100", () => {
    expect(z.array(ChatMessage).safeParse([{ role: "assistant", content: null, tool_calls: Array(101).fill(call("x")) }]).success).toBe(false)
  })
})

describe("trimForRequest", () => {
  it("keeps everything when short", () => expect(trimForRequest(convo, 1000)).toHaveLength(convo.length))
  it("never cuts a tool result off from its call", () => {
    const t = trimForRequest(convo, 10)
    expect(t[0]).toEqual({ role: "user", content: "alle Rezepte" })
    expect(t).toHaveLength(convo.length - 2)
  })
  it("starts at the newest user message inside the window", () => {
    const more: CM[] = [...convo, { role: "user", content: "danke" }, { role: "assistant", content: "gern" }]
    expect(trimForRequest(more, 3)[0]).toEqual({ role: "user", content: "danke" })
  })
})

describe("pendingCalls", () => {
  it("lists tool calls of the last assistant message without a result", () => {
    const msgs: CM[] = [{ role: "user", content: "heizung" }, { role: "assistant", content: null, tool_calls: [call("h", "set_room_heating")] }]
    expect(pendingCalls(msgs).map((c) => c.id)).toEqual(["h"])
    expect(pendingCalls([...msgs, { role: "tool", tool_call_id: "h", content: "done" }])).toEqual([])
  })
})
