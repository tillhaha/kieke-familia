import { describe, expect, it } from "vitest"
import { describeSources, isLeftovers, mealSources, recipeSource, servingsFromNote } from "@/lib/shoppingFromWeek"

const d = (s: string) => new Date(`${s}T00:00:00Z`)
const lasagne = { name: "Lasagne", servings: 4, ingredients: ["500 g Hackfleisch", "1 Zwiebel"] }
const day = (date: string, rest: Partial<Parameters<typeof mealSources>[0][number]> = {}) => ({
  date: d(date), lunch: null, lunchNote: null, lunchMeal: null, dinner: null, dinnerNote: null, dinnerMeal: null, ...rest,
})

describe("servingsFromNote", () => {
  it.each([
    ["4 servings", 4], ["für 6 Portionen", 6], ["3 Personen", 3], ["2 porciones", 2],
    ["Gäste! 5 Portionen bitte", 5], ["2,5 servings", 2.5], ["4x Portionen", 4],
  ])("reads %s", (note, n) => expect(servingsFromNote(note)).toBe(n))
  it.each(["", null, "lecker", "200 g Mehl", "ab 18 Uhr", "0 servings"])("ignores %s", (note) =>
    expect(servingsFromNote(note)).toBeNull())
})

describe("isLeftovers", () => {
  it.each(["Reste", "reste", "Reste vom Curry", "Curry-Reste", "Pizza (Reste)"])("%s is leftovers", (c) => expect(isLeftovers(c)).toBe(true))
  it.each(["", null, "Pizza", "Restaurant", "Gemüsereste-Suppe"])("%s is not", (c) => expect(isLeftovers(c)).toBe(false))
})

describe("mealSources", () => {
  it("scales recipes to 2 servings, or to the servings in the note", () => {
    const [a, b] = mealSources([
      day("2026-11-15", { dinner: "Lasagne", dinnerMeal: lasagne }),
      day("2026-11-16", { lunch: "Lasagne", lunchNote: "6 Portionen", lunchMeal: lasagne }),
    ])
    expect(a).toMatchObject({ kind: "recipe", factor: 0.5, targetServings: 2 })
    expect(b).toMatchObject({ kind: "recipe", factor: 1.5, targetServings: 6 })
  })
  it("reads ingredients from the note when no recipe is linked", () => {
    const [s] = mealSources([day("2026-11-16", { dinner: "Pizza", dinnerNote: "1 Teig\n200 g Mozzarella" })])
    expect(s).toMatchObject({ kind: "note", title: "Pizza" })
  })
  it("skips leftovers, empty cells and recipes without ingredients", () => {
    expect(mealSources([
      day("2026-11-17", { lunch: "Reste", lunchNote: "Reis" }),
      day("2026-11-18", { lunch: "Reste vom Curry" }),
      day("2026-11-19", { dinnerMeal: { name: "Leer", servings: 2, ingredients: [] } }),
    ])).toEqual([])
  })
})

describe("recipeSource / describeSources", () => {
  it("adds a single recipe 1:1 without a date", () => {
    const text = describeSources([recipeSource(lasagne)])
    expect(text).toContain("## Lasagne (recipe is for 4 servings, we cook 4 — use quantities as written)")
  })
  it("tells the model the scaling factor per planned meal", () => {
    const text = describeSources(mealSources([day("2026-11-15", { dinner: "Lasagne", dinnerMeal: lasagne })]))
    expect(text).toContain("## Lasagne (2026-11-15 dinner; recipe is for 4 servings, we cook 2 — multiply every quantity by 0.5)")
  })
})
