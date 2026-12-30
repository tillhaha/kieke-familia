// src/app/kids/StoryPuzzles.tsx
// The puzzles of the first story "Wo ist Mimi?". Each one is mixed anew every time.
"use client"

import { useState, type MouseEvent } from "react"
import { Animal } from "./Animals"
import { useHelp } from "./help"
import { note, say } from "./sound"
import styles from "./kids.module.css"
import { Princess, type Dress } from "./StoryFigures"
import {
  Berry, Bow, ChefHat, Counter, GEMS, Garden, GemStone, Kitchen, Milk, PRINT_NAMES, Tower, TowerDoor, TowerRoom, Track, type Gem, type Print,
} from "./StoryScenes"
import { GLOW, right, shuffled, useMisses } from "./StoryParts"
import { INK, at, useRun } from "./ui"

export type Item = "bow" | "milk"
export type PuzzleProps = {
  dress: Dress
  /** What Mila has found on the way she chose */
  item: Item
  /** Harder than the first time */
  hard: boolean
  onSolved: () => void
}

// ── Garden: whose track is it? ──

export function Tracks({ dress, hard, onSolved }: PuzzleProps) {
  const [prints] = useState(() => shuffled<Print>(hard ? ["cat", "bird", "hoof", "dog", "bunny"] : ["cat", "bird", "hoof"]))
  const [found, setFound] = useState(false)
  const { help, miss } = useMisses()
  const run = useRun()
  const pick = async (e: MouseEvent<HTMLElement>, kind: Print) => {
    if (found) return
    if (kind !== "cat") return miss(e)
    const wait = run.start()
    setFound(true)
    right()
    await wait(1100)
    onSolved()
  }
  return (
    <>
      <Garden />
      <div style={at(50, 400)}><Princess dress={dress} width={220} arm="up" /></div>
      {prints.map((kind, i) => (
        <button key={kind} type="button" aria-label={PRINT_NAMES[kind]} onClick={(e) => void pick(e, kind)}
          style={{ ...(hard ? at(286 + i * 176, 500, 164, 190) : at(320 + i * 280, 460, 250, 250)), borderRadius: hard ? 46 : 60, background: "#f5e3bd", display: "grid", placeItems: "center",
            ...((found || help) && kind === "cat" && GLOW) }}>
          <Track kind={kind} size={hard ? 128 : 170} />
        </button>
      ))}
    </>
  )
}

// ── Kitchen: put the right number of strawberries on the plate ──

const BASKET = 6
const BASKET_HARD = 10

export function Berries({ dress, hard, count, onSolved }: PuzzleProps & { count: number }) {
  const [plate, setPlate] = useState(0)
  const [done, setDone] = useState(false)
  const { help, miss } = useMisses(false)
  useHelp(done ? null : plate ? ["mila-berries"] : ["story-berries", `n${count}`])
  const run = useRun()
  const put = (n: number) => {
    if (done) return
    setPlate(n)
    note(420 + n * 60, 0.12)
    if (n > plate) say(`n${n}`)
  }
  const check = async (e: MouseEvent<HTMLElement>) => {
    if (done) return
    if (plate !== count) return miss(e, "story-berries", `n${count}`)
    const wait = run.start()
    setDone(true)
    right()
    await wait(1100)
    onSolved()
  }
  const slots = Math.max(plate, help ? count : 0)
  // Up to five in a row on the plate
  const row = (i: number) => Math.min(5, slots - Math.floor(i / 5) * 5)
  const place = (i: number) => (hard
    ? at(640 + ((i % 5) - (row(i) - 1) / 2) * 74 - 36, (slots > 5 ? 496 : 530) + Math.floor(i / 5) * 72)
    : at(640 + (i - (slots - 1) / 2) * 74 - 36, 530))
  const basket = hard ? BASKET_HARD : BASKET
  return (
    <>
      <Kitchen />
      <div style={at(800, 268)}><Animal kind="fawn" width={280} /><ChefHat width={150} style={{ position: "absolute", left: 65, top: -44 }} /></div>
      <div style={at(100, 236)}><Princess dress={dress} width={220} /></div>
      <Counter />
      <div role="img" aria-label={`${count} Erdbeeren`} style={{
        ...at(480, 150, 300, 230), borderRadius: 60, background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontSize: 120, lineHeight: 1.1, fontWeight: 700, color: "#a3315f" }}>{count}</span>
        {!hard && <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: count }, (_, i) => <Berry key={i} size={42} />)}</span>}
      </div>
      <svg width="60" height="50" viewBox="0 0 60 50" aria-hidden="true" style={at(770, 290)}><path d="M0 0l60 26L0 44z" fill="#fff" /></svg>
      {Array.from({ length: basket - plate }, (_, i) => (
        <button key={i} type="button" aria-label="Erdbeere auf den Teller legen" onClick={() => put(plate + 1)}
          style={{ ...(hard ? at(62 + (i % 5) * 72, 408 + Math.floor(i / 5) * 78, 72, 84) : at(92 + (i % 3) * 100, 400 + Math.floor(i / 3) * 84, 96, 96)), background: "transparent", display: "grid", placeItems: "center" }}>
          <Berry size={hard ? 66 : 76} />
        </button>
      ))}
      {help && Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ ...place(i), width: 72, height: 84, boxSizing: "border-box", borderRadius: 30, border: "5px dashed #f0b026" }} />
      ))}
      {Array.from({ length: plate }, (_, i) => (
        <button key={i} type="button" aria-label="Erdbeere zurück in den Korb" onClick={() => put(plate - 1)}
          style={{ ...place(i), width: 72, height: 88, background: "transparent", display: "grid", placeItems: "center" }}>
          <Berry size={66} />
        </button>
      ))}
      <button type="button" onClick={(e) => void check(e)} disabled={!plate}
        style={{ ...at(490, 696, 300, 92), borderRadius: 46, background: "#ffc93c", fontSize: 34, fontWeight: 700, opacity: plate ? 1 : 0.5 }}>Fertig!</button>
    </>
  )
}

// ── Tower door: which stone comes next? ──

export function Door({ dress, onSolved }: PuzzleProps) {
  const [[a, b]] = useState(() => {
    // One round and one diamond, so it doesn't depend on seeing the colours
    const [round, diamond] = [shuffled(GEMS.filter((g) => g.shape === "round"))[0], shuffled(GEMS.filter((g) => g.shape === "diamond"))[0]]
    return shuffled([round, diamond])
  })
  const [choices] = useState(() => shuffled([a, b]))
  const [open, setOpen] = useState(false)
  const { help, miss } = useMisses()
  const run = useRun()
  const pick = async (e: MouseEvent<HTMLElement>, gem: Gem) => {
    if (open) return
    if (gem !== b) return miss(e)
    const wait = run.start()
    setOpen(true)
    right()
    await wait(500)
    say("story-open")
    await wait(2500)
    onSolved()
  }
  return (
    <>
      <Tower><TowerDoor open={open} /></Tower>
      {[a, b, a, b, a, b].map((gem, i) => (
        <div key={i} style={{ ...at(222 + i * 124, 164, 112, 112), display: "grid", placeItems: "center" }}>
          {i < 5 || open ? <GemStone gem={gem} size={96} /> : (
            <span style={{ width: 92, height: 92, boxSizing: "border-box", borderRadius: 30, border: "5px dashed #fff", color: "#fff", fontSize: 54, lineHeight: "80px", fontWeight: 700, textAlign: "center" }}>?</span>
          )}
        </div>
      ))}
      <div style={at(120, 400)}><Princess dress={dress} width={220} arm="up" /></div>
      {!open && choices.map((gem, i) => (
        <button key={gem.name} type="button" aria-label={gem.name} onClick={(e) => void pick(e, gem)}
          style={{ ...at(810 + i * 170, 430, 150, 150), borderRadius: 48, background: "#fff", display: "grid", placeItems: "center", ...(help && gem === b && GLOW) }}>
          <GemStone gem={gem} size={112} />
        </button>
      ))}
    </>
  )
}

// ── Tower room: build stairs from the smallest box to the biggest ──

const FLOOR = 690
const BOX_NAMES = ["Kleine Kiste", "Mittlere Kiste", "Große Kiste"]
/** [size, x] from small to big */
const EASY_BOXES = [[80, 700], [130, 780], [190, 910]]
const HARD_BOXES = [[106, 672], [132, 778], [160, 910]]
const KITTEN = 150
/** Where Mimi's feet can be: shelf, the boxes from high to low, the floor next to Mila */
const steps = (boxes: number[][]) => [[960, 330], ...[...boxes].reverse().map(([size, x]) => [x + size / 2 - KITTEN / 2, FLOOR - size]), [520, FLOOR + 20], [330, FLOOR + 40]]

export function Stairs({ dress, item, hard, onSolved }: PuzzleProps) {
  const boxes = hard ? HARD_BOXES : EASY_BOXES
  const way = steps(boxes)
  const [order] = useState(() => {
    // Lying in the right order already would give it away
    let mixed = shuffled([0, 1, 2])
    while (mixed.join() === "0,1,2") mixed = shuffled(mixed)
    return mixed
  })
  const [placed, setPlaced] = useState(0)
  const [step, setStep] = useState(0)
  const { help, miss } = useMisses()
  const run = useRun()

  const put = async (e: MouseEvent<HTMLElement>, box: number) => {
    if (box < placed || placed === boxes.length) return
    if (box !== placed) return miss(e)
    right()
    setPlaced(placed + 1)
    if (placed + 1 < boxes.length) return
    const wait = run.start()
    await wait(900)
    say(item === "bow" ? "story-play" : "story-drink")
    for (let s = 1; s < way.length; s++) {
      note(500 + s * 70, 0.12)
      setStep(s)
      await wait(560)
    }
    await wait(1300)
    onSolved()
  }

  const lying = (box: number) => 262 + order.slice(0, order.indexOf(box)).reduce((x, b) => x + boxes[b][0] + 16, 0)
  const [x, y] = way[step]
  return (
    <>
      <Tower><TowerRoom /></Tower>
      {boxes.map(([size, goal], i) => (
        <button key={size} type="button" aria-label={BOX_NAMES[i]} aria-pressed={i < placed} onClick={(e) => void put(e, i)} className={styles.glide}
          style={{ ...at(i < placed ? goal : lying(i), FLOOR - size + (i < placed ? 0 : 60), size, size), borderRadius: 10, ...(help && i === placed && GLOW) }}>
          <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ display: "block" }}>
            <rect width="100" height="100" rx="7" fill="#d99a5b" />
            <path d="M90 0h3q7 0 7 7v86q0 7-7 7h-3z" fill="#b9753f" />
            <path d="M9 10h74M9 90h74M12 80l68-60" stroke="#b9753f" strokeWidth="7" strokeLinecap="round" />
          </svg>
        </button>
      ))}
      <div style={at(20, 390)}><Princess dress={dress} width={220} arm="up" /></div>
      {item === "bow"
        ? <div className={placed === boxes.length ? styles.swing : undefined} style={{ ...at(164, 548), transformOrigin: "50% 0" }}><Bow size={90} /></div>
        : <div style={at(190, 690)}><Milk size={110} /></div>}
      <div className={styles.hop} style={{ ...at(0, 0), transform: `translate(${x}px, ${y - KITTEN * 1.03}px)`, pointerEvents: "none", color: INK }}>
        <Animal kind="kitten" width={KITTEN} />
      </div>
    </>
  )
}
