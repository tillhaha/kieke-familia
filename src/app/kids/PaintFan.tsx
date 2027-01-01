// src/app/kids/PaintFan.tsx
// The fan beside a tool or colour of the painting game: its variants as small pictures.
"use client"

import { useEffect, useRef, type ReactNode } from "react"
import styles from "./kids.module.css"
import { at } from "./ui"

/** Beside the tool (left) or the colour (right) with this index; the tip points at the button */
export function Fan({ label, tool, colour, children }: { label: string; tool?: number; colour?: number; children: ReactNode }) {
  const height = tool === undefined ? 116 : 148
  const middle = tool === undefined ? 66 + (colour ?? 0) * 84 : 175 + tool * 102
  const top = Math.max(middle - height / 2, 12)
  return (
    <div role="group" aria-label={label} className={styles.fan} style={{ ...at(0, top, undefined, height), ...(tool === undefined ? { left: "auto", right: 138 } : { left: 158 }) }}>
      <span aria-hidden="true" className={styles.fanTip} style={{ top: middle - top - 13, [tool === undefined ? "right" : "left"]: -12 }} />
      {children}
    </div>
  )
}

export function FanItem({ label, active, onClick, children }: { label: string; active: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={styles.fanItem}>{children}{label}</button>
}

/** A small canvas of 100×70, drawn with the brush or pattern itself */
export function Swatch({ draw }: { draw: (g: CanvasRenderingContext2D) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current!.getContext("2d")!
    g.setTransform(2, 0, 0, 2, 0, 0)
    g.clearRect(0, 0, 100, 70)
    draw(g)
  })
  return <canvas ref={ref} width={200} height={140} aria-hidden="true" style={{ width: 100, height: 70 }} />
}
