// src/app/guides/[slug]/page.tsx
// One public guide (no login). Drafts are only visible to guide editors.
import { cache } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Pencil } from "lucide-react"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { prisma } from "@/lib/prisma"
import { sessionIsGuideEditor } from "@/lib/guides"
import { GuideMarkdown } from "../GuideMarkdown"
import styles from "../guides.module.css"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

const loadGuide = cache(async (slug: string) => {
  const guide = await prisma.guide.findUnique({ where: { slug } }).catch(() => null)
  if (!guide) return null
  if (!guide.published && !(await sessionIsGuideEditor())) return null
  return guide
})

export async function generateMetadata({ params }: Props) {
  const guide = await loadGuide((await params).slug)
  if (!guide) return { title: "Guide nicht gefunden – YourKieke" }
  return { title: `${guide.title} – YourKieke`, description: guide.summary ?? undefined }
}

export default async function GuidePage({ params }: Props) {
  const guide = await loadGuide((await params).slug)
  if (!guide) notFound()
  const editor = await sessionIsGuideEditor()

  return (
    <Page width="narrow">
      <Link href="/guides" className={styles.back}>← Alle Guides</Link>
      <PageHeader
        title={guide.title}
        addon={!guide.published ? <span className={styles.draftBadge}>Entwurf</span> : undefined}
        actions={editor ? <Button href={`/guides/edit/${guide.id}`} size="sm" icon={<Pencil size={14} />}>Bearbeiten</Button> : undefined}
      />
      {guide.summary && <p className={styles.summary}>{guide.summary}</p>}
      <GuideMarkdown markdown={guide.markdown} />
    </Page>
  )
}
