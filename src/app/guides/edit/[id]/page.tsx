// src/app/guides/edit/[id]/page.tsx — edit a guide; /guides/edit/new creates one
"use client"

import { useParams } from "next/navigation"
import { GuideEditor } from "../GuideEditor"

export default function EditGuidePage() {
  const { id } = useParams<{ id: string }>()
  return <GuideEditor key={id} id={id === "new" ? undefined : id} />
}
