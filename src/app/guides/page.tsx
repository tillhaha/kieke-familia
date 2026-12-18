// src/app/guides/page.tsx
// Public overview of all published guides (no login). Guide editors also see drafts
// and get links to the editor.
import Link from "next/link"
import { Plus } from "lucide-react"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { listGuides, sessionIsGuideEditor } from "@/lib/guides"
import styles from "./guides.module.css"

export const dynamic = "force-dynamic"
export const metadata = { title: "Guides – YourKieke", description: "Anleitungen und Zusammenfassungen zum Nachlesen." }

const dateFmt = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "Europe/Berlin" })

export default async function GuidesPage() {
  const editor = await sessionIsGuideEditor()
  const guides = await listGuides(editor).catch((err) => {
    console.error("[guides] list failed:", err)
    return []
  })

  return (
    <Page width="narrow">
      <PageHeader
        title="Guides"
        actions={editor ? <Button href="/guides/edit/new" variant="primary" size="sm" icon={<Plus size={16} />}>Neuer Guide</Button> : undefined}
      />
      <p className={styles.lead}>Anleitungen und Zusammenfassungen zum Nachlesen.</p>

      {guides.length === 0 ? (
        <p className={styles.lead}>Noch keine Guides veröffentlicht.</p>
      ) : (
        <ul className={styles.list}>
          {guides.map((g) => (
            <li key={g.id}>
              <Link className={styles.card} href={`/guides/${g.slug}`}>
                <h2 className={styles.cardTitle}>{g.title}</h2>
                {g.summary && <p className={styles.cardSummary}>{g.summary}</p>}
                <div className={styles.cardMeta}>
                  {!g.published && <span className={styles.draftBadge}>Entwurf</span>}
                  <span>Aktualisiert {dateFmt.format(g.updatedAt)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}
