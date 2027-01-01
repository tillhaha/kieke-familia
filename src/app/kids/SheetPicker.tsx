// src/app/kids/SheetPicker.tsx
// "Such dir ein Bild aus!": the colouring sheets in groups: small motifs, large ones with many
// details and, if there are any, the wish pictures the parents approved. Painted sheets carry a star.
"use client"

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

export type Wish = { id: string; wish: string; approvedAt: string }
export const wishSrc = (w: Wish) => `/api/kids/wishes/${w.id}`

const GROUPS = [
  { label: "Kleine Bilder", clip: "paint-small", icon: <rect x="6.500" y="7.500" width="11" height="9" rx="1.800" /> },
  { label: "Große Bilder", clip: "paint-large", icon: <><rect x="2" y="4" width="20" height="16" rx="2.500" /><path d="M5 17l4-5 4 4 3-4 3 5" /></> },
  { label: "Wunschbilder", clip: "paint-wish", icon: <><path d="M4 20L14.500 9.500" /><path d="M17 2l1.300 3.700L22 7l-3.700 1.300L17 12l-1.300-3.700L12 7l3.700-1.300z" fill="currentColor" /></> },
]

export function SheetPicker({ stars, wishes, group, onGroup, onPick, onWish, onClose }: {
  stars: number[]; wishes: Wish[]; group: number; onGroup: (group: number) => void
  onPick: (level: number) => void; onWish: (wish: Wish) => void; onClose: () => void
}) {
  return (
    <div className={styles.overlay} role="dialog" aria-label="Bild aussuchen">
      <div style={{ ...at(68, 24), display: "flex", gap: 14 }}>
        {GROUPS.slice(0, wishes.length ? 3 : 2).map((g, i) => (
          <button key={g.label} type="button" aria-pressed={group === i} onClick={() => { onGroup(i); explain(g.clip) }} className={styles.group}>
            <Icon size={46} stroke={2.2}>{g.icon}</Icon>{g.label}
          </button>
        ))}
      </div>
      <button type="button" aria-label="Schließen" onClick={onClose} className={styles.round} style={{ ...at(1064, 22), background: "#ffc93c" }}>
        <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
      </button>
      <div className={styles.gallery} style={{ ...at(60, 122), height: 698, gridTemplateColumns: `repeat(${group ? 3 : 4}, 1fr)` }}>
        {group === 2 && wishes.map((w) => (
          // eslint-disable-next-line @next/next/no-img-element -- private file behind a session check
          <button key={w.id} type="button" aria-label={w.wish} onClick={() => onWish(w)} className={styles.thumb}><img src={wishSrc(w)} alt="" loading="lazy" draggable={false} /></button>
        ))}
        {group < 2 && SHEETS.map(({ name, big = false }, i) => big === (group === 1) && (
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
