// src/lib/familyFeatureTypes.ts
// Shared by server and browser (no server imports here).
export type FamilyFeatures = {
  /** Homematic IP heating: page, navbar icon, settings, smart schedule, assistant/MCP tools */
  heating: boolean
  /** Shared custody (with us / at the other household): week planner rows, calendar, heating rule */
  custody: boolean
  /** Label of the calendar link in the week planner (null = default text) */
  calendarTitle: string | null
  /** Children with a custody schedule, in order (CustodySchedule.personName) */
  custodyChildren: string[]
  /** Name of the other household, e.g. the other parent (null = generic "other parent" label) */
  custodyOtherHome: string | null
  /** Kids area with games (/kids) is set up (Settings → Kids area) */
  kids: boolean
}

export const MAX_CUSTODY_CHILDREN = 10
const MAX_NAME = 40

/** Trimmed, de-duplicated (case-insensitive) child names, at most 10; null if the input isn't a string list */
export function cleanChildNames(input: unknown): string[] | null {
  if (!Array.isArray(input) || input.some((n) => typeof n !== "string")) return null
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of input as string[]) {
    const name = raw.trim().slice(0, MAX_NAME)
    if (!name || seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    out.push(name)
  }
  return out.slice(0, MAX_CUSTODY_CHILDREN)
}

export function cleanOtherHome(input: string): string | null {
  return input.trim().slice(0, MAX_NAME) || null
}

/** "with us" / "at Mona's (the other household)" — English wording for the assistant, MCP tools and logs */
export function custodyPlaceText(location: string, otherHome: string | null): string {
  if (location === "WITH_US") return "with us"
  return otherHome ? `at ${otherHome}'s (the other household)` : "at the other parent's"
}
