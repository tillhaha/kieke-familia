// src/lib/custodyLabels.ts
// UI wording for custody entries ("With us" / "With Mona" / "With the other parent").
import type { Translations } from "@/lib/i18n"

import type { CustodyLocation } from "./custodySchedule"

export type { CustodyLocation }

/** "With Mona" when the family named the other household, else "With the other parent" */
export function withOtherLabel(t: Translations, otherHome: string | null | undefined): string {
  return otherHome ? t.weekBlock.withOther.replace("{name}", otherHome) : t.weekBlock.withOtherParent
}

export function custodyPlaceLabel(t: Translations, location: CustodyLocation, otherHome: string | null | undefined): string {
  return location === "WITH_US" ? t.weekBlock.withUs : withOtherLabel(t, otherHome)
}
