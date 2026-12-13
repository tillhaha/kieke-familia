// src/app/travel/ShareGuide.tsx
// How to set up the iPhone Shortcut that sends receipts to /api/receipts/inbox.
"use client"

import { useState } from "react"
import { Smartphone } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Button } from "@/components/ui/Button"
import styles from "./travel.module.css"

export function ShareGuide() {
  const { t, lang } = useTranslation()
  const tr = t.travel
  const [copied, setCopied] = useState(false)
  const address = typeof window === "undefined"
    ? "/api/receipts/inbox"
    : `${window.location.origin}/api/receipts/inbox${lang === "de" ? "" : "?lang=en"}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard blocked — the address stays selectable
    }
  }

  return (
    <details className={styles.guide}>
      <summary className={styles.guideSummary}><Smartphone size={16} /> {tr.shareTitle}</summary>
      <div className={styles.guideBody}>
        <p>{tr.shareIntro}</p>
        <ol className={styles.guideSteps}>
          <li>{tr.shareStep1} <Button size="sm" variant="ghost" href="/settings?section=integrations">{tr.shareTokenLink}</Button></li>
          <li>{tr.shareStep2}</li>
          <li>{tr.shareStep3}</li>
          <li>{tr.shareStep4}</li>
          <li>{tr.shareStep5}</li>
        </ol>
        <div className={styles.guideAddress}>
          <span className={styles.label}>{tr.shareAddress}</span>
          <code className={styles.guideCode}>{address}</code>
          <Button size="sm" variant="secondary" onClick={copy}>{copied ? tr.copied : tr.copy}</Button>
        </div>
        <p className={styles.hint}>{tr.shareHeicTip}</p>
      </div>
    </details>
  )
}
