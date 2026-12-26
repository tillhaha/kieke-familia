// src/app/kids/SheetPicker.tsx
// "Such dir ein Bild aus!": all colouring sheets as small pictures, painted ones carry a star.
"use client"

import { SHEETS } from "./paintSheets"
import styles from "./kids.module.css"
import { Icon, INK, STAR_PATH, at } from "./ui"

function Preview({ index }: { index: number }) {
  const { sheet: { areas, eyes: [x1, x2, y, size = 1], nose }, byNumbers } = SHEETS[index]
  return (
    <svg viewBox="0 0 800 640" width="100%" aria-hidden="true" style={{ display: "block" }}>
      <g stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {areas.map((a, i) => (
          <g key={a.key}>
            <path d={a.d} fill="#fff" stroke={i ? INK : "none"} />
            {a.details && <path d={a.details} fill="none" />}
          </g>
        ))}
      </g>
      {[x1, x2].map((x) => <ellipse key={x} cx={x} cy={y} rx={15 * size} ry={18 * size} fill={INK} />)}
      {nose && <path d={nose} fill={INK} />}
      {byNumbers && areas.map((a) => a.number && (
        <text key={a.key} x={a.number[1]} y={a.number[2] + 16} textAnchor="middle" fontSize={a.number[3] ? 38 : 60} fontWeight="700" fill="#8a4fc0">{a.number[0] + 1}</text>
      ))}
    </svg>
  )
}

export function SheetPicker({ stars, onPick, onClose }: { stars: number[]; onPick: (level: number) => void; onClose: () => void }) {
  return (
    <div className={styles.overlay} role="dialog" aria-label="Bild aussuchen">
      <h2 style={{ ...at(200, 34, 780), color: "#fff", fontSize: 40, textAlign: "center" }}>Such dir ein Bild aus!</h2>
      <button type="button" aria-label="Schließen" onClick={onClose} className={styles.round} style={{ ...at(1064, 22), background: "#ffc93c" }}>
        <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
      </button>
      <div className={styles.gallery} style={{ ...at(60, 116), height: 690 }}>
        {SHEETS.map(({ name }, i) => (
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
