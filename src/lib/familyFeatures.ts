// src/lib/familyFeatures.ts
// Optional modules a family can switch on or off (Settings → Family → Features).
import { prisma } from "@/lib/prisma"
import type { FamilyFeatures } from "./familyFeatureTypes"

export type { FamilyFeatures }

export const NO_FEATURES: FamilyFeatures = {
  heating: false, custody: false, calendarTitle: null, custodyChildren: [], custodyOtherHome: null, kids: false,
}

export async function getFamilyFeatures(familyId: string): Promise<FamilyFeatures> {
  const f = await prisma.family.findUnique({
    where: { id: familyId },
    select: { heatingEnabled: true, custodyEnabled: true, calendarTitle: true, custodyChildren: true, custodyOtherHome: true },
  })
  if (!f) return NO_FEATURES
  // Never let a missing table (deploy before `prisma db push`) take the whole app down
  const kids = await prisma.kidsArea.count({ where: { familyId } }).then((n) => n > 0).catch(() => false)
  let children = f.custodyChildren
  if (f.custodyEnabled && children.length === 0) {
    // Families from before the children list: use the names already in the schedule
    const rows = await prisma.custodySchedule.findMany({
      where: { familyId }, distinct: ["personName"], select: { personName: true }, orderBy: { personName: "asc" },
    })
    children = rows.map((r) => r.personName)
  }
  return {
    heating: f.heatingEnabled,
    custody: f.custodyEnabled,
    calendarTitle: f.calendarTitle,
    custodyChildren: children,
    custodyOtherHome: f.custodyOtherHome,
    kids,
  }
}
