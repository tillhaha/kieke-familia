// src/app/kids/SheetPicker.tsx
// "Such dir ein Bild aus!": the colouring sheets in two groups, small motifs and large ones with
// many details. Painted ones carry a star.
"use client"

import { useState } from "react"
import { explain } from "./sound"
import { SHEETS } from "./paintSheets"
import styles from "./kids.module.css"
import { Icon, INK, STAR_PATH, at } from "./ui"

function Preview({ index }: { index: number }) {
  const { sheet: { areas, eyes, nose, fine }, byNumbers } = SHEETS[index]
  return (
    <svg viewBox="0 0 800 640" width="100%" aria-hidden="true" style={{ display: "block" }}>
      <g stroke={INK} strokeWidth={fine ? 7 : 9} strokeLinecap="round" strokeLinejoin="round">
        {areas.map((a, i) => (
          <g key={a.key}>
            <path d={a.d} fill="#fff" stroke={i ? INK : "none"} />
            {a.details && <path d={a.details} fill="none" />}
          </g>
        ))}
      </g>
      {eyes.map(([x1, x2, y, size = 1]) => (
        <g key={`${x1} ${y}`} fill={INK}>
          <ellipse cx={x1} cy={y} rx={15 * size} ry={18 * size} />
          <ellipse cx={x2} cy={y} rx={15 * size} ry={18 * size} />
        </g>
      ))}
      {nose && <path d={nose} fill={INK} />}
      {byNumbers && areas.map((a) => a.number && (
        <text key={a.key} x={a.number[1]} y={a.number[2] + 16} textAnchor="middle" fontSize={a.number[3] ? 38 : 60} fontWeight="700" fill="#8a4fc0">{a.number[0] + 1}</text>
      ))}
    </svg>
  )
}

const GROUPS = [
  { label: "Kleine Bilder", clip: "paint-small", icon: <rect x="6.500" y="7.500" width="11" height="9" rx="1.800" /> },
  { label: "Große Bilder", clip: "paint-large", icon: <><rect x="2" y="4" width="20" height="16" rx="2.500" /><path d="M5 17l4-5 4 4 3-4 3 5" /></> },
]

/** `startBig` = the group that is open first */
export function SheetPicker({ stars, startBig, onPick, onClose }: { stars: number[]; startBig: boolean; onPick: (level: number) => void; onClose: () => void }) {
  const [group, setGroup] = useState(startBig ? 1 : 0)
  return (
    <div className={styles.overlay} role="dialog" aria-label="Bild aussuchen">
      <div style={{ ...at(68, 24), display: "flex", gap: 20 }}>
        {GROUPS.map((g, i) => (
          <button key={g.label} type="button" aria-pressed={group === i} onClick={() => { setGroup(i); explain(g.clip) }} className={styles.group}>
            <Icon size={46} stroke={2.2}>{g.icon}</Icon>{g.label}
          </button>
        ))}
      </div>
      <button type="button" aria-label="Schließen" onClick={onClose} className={styles.round} style={{ ...at(1064, 22), background: "#ffc93c" }}>
        <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
      </button>
      <div className={styles.gallery} style={{ ...at(60, 122), height: 698, gridTemplateColumns: `repeat(${group ? 3 : 4}, 1fr)` }}>
        {SHEETS.map(({ name, big = false }, i) => big === (group === 1) && (
          <button key={name} type="button" aria-label={stars.includes(i) ? `${name}, geschafft` : name} onClick={() => onPick(i)} className={styles.thumb} style={{ position: "relative" }}>
            <Preview index={i} />
            {stars.includes(i) && (
              <svg width="58" height="58" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", right: 6, top: 6 }}>
                <path d={STAR_PATH} fill="#ffc93c" stroke={INK} strokeWidth="1.500" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
