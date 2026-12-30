// src/app/kids/StoryUnicorn.tsx
// Story 3 "Das Regenbogen-Einhorn": it has lost its colours.
//
//   where? ─ meadow: find the twins ─┐
//          └ clouds: which has more? ┴→ red, yellow, blue → mix three colours → build the rainbow
//   → what now? ─ ride: catch the stars
//               └ slide: the animals slide down the rainbow
"use client"

import { useState, type MouseEvent } from "react"
import type { KidsAnimal } from "@/lib/kidsTypes"
import { Animal } from "./Animals"
import { fanfare, note, say } from "./sound"
import { Princess, RAINBOW, Unicorn, type Dress } from "./StoryFigures"
import { Choice, GLOW, Rounds, StoryFrame, right, shuffled, useAll, useMisses, useStory, type Look, type StoryProps } from "./StoryParts"
import { Arc, Butterfly, Cloud, CloudLand, Meadow, PICTURES, PaintPot, Shape, Slide, arcRadius } from "./StoryWorlds"
import styles from "./kids.module.css"
import { INK, at, useRun } from "./ui"

type Place = "where" | "meadow" | "clouds" | "paints" | "mix" | "rainbow" | "next" | "ride" | "slide"
type PuzzleProps = { dress: Dress; onSolved: () => void }
type HardProps = PuzzleProps & { hard: boolean }

const MEADOW = "linear-gradient(#bfe6f7 50%, #74c78f 50%)"
const SKY = "linear-gradient(#8bd0ee 50%, #fff 50%)"
const LOOK: Record<Place, Look> = {
  where: ["Wo suchen wir die Farben?", INK, MEADOW],
  meadow: ["Welche zwei sind gleich?", INK, MEADOW],
  clouds: ["Welche Wolke hat mehr Tropfen?", INK, SKY],
  paints: ["Rot, Gelb und Blau!", INK, MEADOW],
  mix: ["Welche zwei Farben mischst du?", INK, MEADOW],
  rainbow: ["Bau den Regenbogen!", INK, MEADOW],
  next: ["Was machen wir jetzt?", INK, MEADOW],
  ride: ["Fang die Sterne!", INK, SKY],
  slide: ["Tipp die Tiere an!", INK, SKY],
}
/** How Katja helps when it doesn't go on */
const TIPS: Partial<Record<Place, string | null>> = { where: "mila-pick", meadow: "mila-twins", clouds: "mila-drops", mix: "mila-mix", next: "mila-pick" }
const ROUNDS = 3

// ── Meadow: find the two butterflies that are alike ──

const WINGS = ["#e8465a", "#f0b026", "#3f8fd6"]
const SPOTS = [[310, 180], [540, 230], [780, 170], [360, 420], [600, 470], [840, 400]]
const HARD_SPOTS = [[262, 180], [452, 150], [642, 190], [832, 158], [262, 410], [452, 452], [642, 412], [832, 390]]
const swarm = (count: number) => {
  const kinds = shuffled(WINGS.flatMap((color) => [0, 1, 2].map((spots) => ({ color, spots })))).slice(0, count - 1)
  return shuffled([...kinds, kinds[0]])
}

function Butterflies({ dress, hard, onSolved }: HardProps) {
  const spots = hard ? HARD_SPOTS : SPOTS
  const [round, setRound] = useState(0)
  const [flies, setFlies] = useState(() => swarm(spots.length))
  const [picked, setPicked] = useState<number | null>(null)
  const [pair, setPair] = useState(false)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const twin = (i: number) => flies.some((f, k) => k !== i && f === flies[i])
  const tap = async (e: MouseEvent<HTMLElement>, i: number) => {
    if (pair) return
    if (picked === null || picked === i) {
      note(587, 0.2)
      return setPicked(picked === i ? null : i)
    }
    if (flies[picked] !== flies[i]) {
      setPicked(null)
      return miss(e)
    }
    const wait = run.start()
    setPair(true)
    setRound(round + 1)
    right()
    await wait(1200)
    if (round + 1 === ROUNDS) return onSolved()
    setFlies(swarm(spots.length))
    setPicked(null)
    setPair(false)
    clear()
  }
  return (
    <>
      <Meadow />
      <Rounds done={round} />
      {flies.map((f, i) => (
        <button key={i} type="button" aria-label={`Schmetterling ${i + 1}`} aria-pressed={picked === i} onClick={(e) => void tap(e, i)}
          style={{ ...at(spots[i][0], spots[i][1], 190, 180), borderRadius: 60, background: picked === i ? "rgba(255,255,255,.75)" : "transparent", display: "grid", placeItems: "center",
            ...((pair || help) && twin(i) && GLOW) }}>
          <Butterfly {...f} size={170} />
        </button>
      ))}
      <div style={at(40, 450)}><Princess dress={dress} width={210} arm="up" /></div>
      <div style={at(1000, 590)}><Unicorn width={160} bright={0} /></div>
    </>
  )
}

// ── Clouds: compare amounts ──

/** Two different amounts, closer together every round */
const drops = (round: number, hard: boolean) => {
  if (hard) {
    const many = 6 + Math.floor(Math.random() * 3) + round
    return shuffled([many, many + 1])
  }
  const less = 3 + Math.floor(Math.random() * 3) + round
  return shuffled([less, less + 3 - round])
}

function Clouds({ dress, hard, onSolved }: HardProps) {
  const [round, setRound] = useState(0)
  const [pair, setPair] = useState(() => drops(0, hard))
  const [found, setFound] = useState(false)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const more = Math.max(...pair)
  const tap = async (e: MouseEvent<HTMLElement>, n: number) => {
    if (found) return
    if (n !== more) return miss(e)
    const wait = run.start()
    setFound(true)
    setRound(round + 1)
    right()
    say(`n${n}`)
    await wait(1500)
    if (round + 1 === ROUNDS) return onSolved()
    setPair(drops(round + 1, hard))
    setFound(false)
    clear()
  }
  return (
    <>
      <CloudLand />
      <Rounds done={round} />
      {pair.map((n, i) => (
        <button key={i} type="button" aria-label={`Wolke mit ${n} Tropfen`} onClick={(e) => void tap(e, n)}
          style={{ ...at(270 + i * 330, 190, 300, 390), borderRadius: 60, background: "rgba(255,255,255,.35)", ...((found || help) && n === more && GLOW) }}>
          <svg width="300" height="390" viewBox="0 0 300 390" aria-hidden="true" style={{ display: "block" }}>
            <Cloud x={20} y={90} scale={2.05} />
            {Array.from({ length: n }, (_, k) => (
              <path key={k} d={`M${hard ? 58 + (k % 4) * 62 : 66 + (k % 3) * 84 + (k % 2) * 8} ${196 + Math.floor(k / (hard ? 4 : 3)) * 62}q26 30 0 46-26-16 0-46z`} fill="#3f8fd6" />
            ))}
          </svg>
        </button>
      ))}
      <div style={at(40, 440)}><Princess dress={dress} width={210} arm="up" /></div>
      <div style={at(970, 540)}><Unicorn width={180} bright={0} /></div>
    </>
  )
}

// ── Mixing ──

const PAINTS = [{ id: "red", name: "Rot", color: RAINBOW[0] }, { id: "yellow", name: "Gelb", color: RAINBOW[2] }, { id: "blue", name: "Blau", color: RAINBOW[4] }]
const MIXES: { id: string; from: string[]; color: string }[] = [
  { id: "orange", from: ["red", "yellow"], color: RAINBOW[1] }, { id: "green", from: ["blue", "yellow"], color: RAINBOW[3] }, { id: "violet", from: ["blue", "red"], color: RAINBOW[5] },
]

function Mix({ dress, order, onSolved }: PuzzleProps & { order: number[] }) {
  const [round, setRound] = useState(0)
  const [bowl, setBowl] = useState<string[]>([])
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const goal = MIXES[order[Math.min(round, ROUNDS - 1)]]
  const pour = async (e: MouseEvent<HTMLElement>, id: string) => {
    if (bowl.length === 2 || bowl.includes(id) || round === ROUNDS) return
    note(bowl.length ? 494 : 440, 0.2)
    const now = [...bowl, id].sort()
    setBowl(now)
    if (now.length < 2) return
    const wait = run.start()
    if (now.join() !== goal.from.join()) {
      miss(e)
      await wait(1500)
      return setBowl([])
    }
    right()
    say(`mila-${goal.id}`) // "Rot und Gelb wird Orange!"
    await wait(2300)
    setRound(round + 1)
    if (round + 1 === ROUNDS) {
      await wait(500)
      return onSolved()
    }
    setBowl([])
    clear()
    say(`uni-${MIXES[order[round + 1]].id}`)
  }
  const mixed = bowl.length === 2 ? MIXES.find((m) => m.from.join() === bowl.join())?.color : PAINTS.find((p) => p.id === bowl[0])?.color
  return (
    <>
      <Meadow />
      <Rounds done={round} />
      <div style={at(40, 430)}><Princess dress={dress} width={210} arm="up" /></div>
      <div style={at(880, 410)}><Unicorn width={260} bright={round} /></div>
      <svg role="img" aria-label="Diese Farbe braucht das Einhorn" width="190" height="190" viewBox="0 0 190 190" style={at(890, 190)}>
        <path d="M95 4c60 0 91 34 91 80s-34 80-80 80l-6 24-26-28C32 152 4 124 4 84S36 4 95 4z" fill="#fff" />
        <path d="M94 34c30-8 58 16 54 42s-20 26-22 46-36 18-48 4-36-8-36-34 22-50 52-58z" fill={goal.color} />
      </svg>
      <svg width="380" height="250" viewBox="0 0 380 250" aria-hidden="true" style={at(390, 220)}>
        <path d="M30 60h320q-6 150-110 160H140Q36 210 30 60z" fill="#8fa3bd" />
        <path d="M190 60h160q-6 150-110 160h-50z" fill="#7287a5" />
        <ellipse cx="190" cy="60" rx="172" ry="46" fill="#5d7190" />
        <ellipse cx="190" cy="64" rx="150" ry="35" fill={mixed ?? "#dfe8f3"} style={{ transition: "fill .5s" }} />
        {mixed && <path d="M90 60q50-22 100 0t100 0" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".5" />}
      </svg>
      {PAINTS.map(({ id, name, color }, i) => (
        <button key={id} type="button" aria-label={name} aria-pressed={bowl.includes(id)} onClick={(e) => void pour(e, id)}
          style={{ ...at(320 + i * 180, 540, 160, 170), borderRadius: 50, display: "grid", placeItems: "center", background: "rgba(255,255,255,.6)", opacity: bowl.includes(id) ? 0.45 : 1,
            ...(help && goal.from.includes(id) && GLOW) }}>
          <PaintPot color={color} size={140} />
        </button>
      ))}
    </>
  )
}

// ── Rainbow: from the biggest arc to the smallest ──

const SMALL = 0.38

function BuildRainbow({ dress, onSolved }: PuzzleProps) {
  const [order] = useState(() => shuffled(RAINBOW.map((_, i) => i)))
  const [placed, setPlaced] = useState(0)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const put = async (e: MouseEvent<HTMLElement>, i: number) => {
    if (i !== placed) return miss(e)
    note([523, 587, 659, 698, 784, 880][i], 0.4)
    setPlaced(placed + 1)
    clear()
    if (placed + 1 < RAINBOW.length) return
    const wait = run.start()
    await wait(500)
    fanfare()
    await wait(2000)
    onSolved()
  }
  const x = (i: number) => 32 + order.slice(0, order.indexOf(i)).reduce((sum, k) => sum + arcRadius(k) * 2 * SMALL + 14, 0)
  return (
    <>
      <Meadow />
      <div style={at(30, 300)}><Princess dress={dress} width={180} arm="up" /></div>
      <div style={at(965, 320)}><Unicorn width={190} bright={placed} /></div>
      <svg width="660" height="330" viewBox="-330 -330 660 330" aria-hidden="true" style={at(260, 230)}><path d="M-325 0A325 325 0 0 1 325 0" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="4 22" strokeLinecap="round" /></svg>
      {RAINBOW.map((_, i) => i < placed && <div key={i} className={styles.pop} style={{ ...at(590 - arcRadius(i), 560 - arcRadius(i)), transformOrigin: "50% 100%" }}><Arc index={i} /></div>)}
      {RAINBOW.map((_, i) => {
        const r = arcRadius(i) * SMALL
        return i >= placed && (
          <button key={i} type="button" aria-label={`Bogen ${i + 1}`} onClick={(e) => void put(e, i)}
            style={{ ...at(x(i) - 6, 790 - r - 14, 2 * r + 12, r + 24), background: "transparent", padding: "10px 6px", borderRadius: 24, ...(help && i === placed && GLOW) }}>
            <Arc index={i} scale={SMALL} />
          </button>
        )
      })}
    </>
  )
}

// ── Endings ──

const FLYING = [[110, 200], [260, 380], [120, 560], [420, 150], [730, 160], [900, 330], [1020, 190], [960, 540]]

function Ride({ dress, onAll }: { dress: Dress; onAll: () => void }) {
  const { done, tap } = useAll(FLYING.length, onAll)
  return (
    <>
      <CloudLand>
        {RAINBOW.map((c, i) => <circle key={c} cx="590" cy="800" r={560 - i * 26} fill="none" stroke={c} strokeWidth="26" />)}
      </CloudLand>
      <div className={styles.party} style={at(420, 262, 340, 510)}>
        <div style={at(95, 0)}><Princess dress={dress} width={150} arm="up" /></div>
        <div style={at(20, 122)}><Unicorn width={300} /></div>
      </div>
      {FLYING.map(([x, y], i) => (
        <button key={x} type="button" aria-label={`Stern ${i + 1}`} aria-pressed={done.includes(i)} onClick={() => tap(i)} className={styles.fly}
          style={{ ...at(done.includes(i) ? 300 + done.indexOf(i) * 74 : x, done.includes(i) ? 736 : y, 110, 110), background: "transparent", display: "grid", placeItems: "center" }}>
          <Shape kind="star" size={done.includes(i) ? 64 : 100} />
        </button>
      ))}
    </>
  )
}

const SLIDERS: [KidsAnimal, string][] = [["kitten", "Mimi"], ["fox", "Fuchs"], ["bunny", "Häschen"], ["chick", "Küken"], ["seal", "Robbe"]]

function SlideDown({ dress, onAll }: { dress: Dress; onAll: () => void }) {
  const { done, tap } = useAll(SLIDERS.length, onAll)
  return (
    <>
      <CloudLand><Slide /></CloudLand>
      <div style={at(590, 210)}><Princess dress={dress} width={170} arm="up" /></div>
      <div style={at(800, 230)}><Unicorn width={200} /></div>
      {SLIDERS.map(([kind, name], i) => {
        const down = done.indexOf(i)
        return (
          <button key={kind} type="button" aria-label={`${name} rutscht`} aria-pressed={down >= 0} onClick={() => tap(i)} className={styles.fly}
            style={{ ...at(down >= 0 ? 980 - down * 130 : 20 + i * 106, down >= 0 ? 650 - down * 14 : i % 2 ? 330 : 220, 130, 144), background: "transparent" }}>
            <Animal kind={kind} width={130} />
          </button>
        )
      })}
    </>
  )
}

export function StoryUnicorn({ dress, hard, onDone, ...frame }: StoryProps) {
  const story = useStory<Place>(TIPS, "where", "uni-start")
  const [order] = useState(() => shuffled([0, 1, 2]))
  const { place, go } = story
  const end = () => void story.finish("uni-end", onDone)
  const found = () => {
    fanfare()
    void story.pass("paints", 3500, ["uni-paints"], "mix", "uni-mix", `uni-${MIXES[order[0]].id}`)
  }
  return (
    <StoryFrame look={LOOK[place]} endTitle="Das Einhorn hat dich lieb!" story={story} {...frame}>
      {(place === "where" || place === "next") && (
        <>
          <Meadow />
          <div style={at(478, 380)}><Unicorn width={230} bright={place === "next" ? 6 : 0} /></div>
          <div style={at(300, 590)}><Princess dress={dress} width={150} arm="up" /></div>
        </>
      )}
      {place === "where" && (
        <Choice onPick={(id) => go(id, id === "meadow" ? "uni-twins" : "uni-more")} options={[
          { id: "meadow", clip: "uni-meadow", label: "Wiese", color: "#17654b", picture: PICTURES.meadow, art: <span style={at(100, 90)}><Butterfly color={WINGS[1]} spots={0} size={200} /></span> },
          { id: "clouds", clip: "uni-clouds", label: "Wolken", color: "#1c5f86", picture: PICTURES.clouds },
        ]} />
      )}
      {place === "meadow" && <Butterflies dress={dress} hard={hard} onSolved={found} />}
      {place === "clouds" && <Clouds dress={dress} hard={hard} onSolved={found} />}
      {place === "paints" && (
        <>
          <Meadow />
          <div style={at(60, 380)}><Princess dress={dress} width={240} arm="up" /></div>
          {PAINTS.map(({ id, color }, i) => <div key={id} className={styles.pop} style={at(320 + i * 180, 320)}><PaintPot color={color} size={170} /></div>)}
          <div style={at(890, 440)}><Unicorn width={230} bright={0} /></div>
        </>
      )}
      {place === "mix" && <Mix dress={dress} order={order} onSolved={() => go("rainbow", "uni-rainbow")} />}
      {place === "rainbow" && <BuildRainbow dress={dress} onSolved={() => go("next", "uni-next", "story-next")} />}
      {place === "next" && (
        <Choice onPick={(id) => go(id, id === "ride" ? "uni-stars" : "uni-animals")} options={[
          { id: "ride", clip: "uni-ride", label: "Reiten", color: "#8a2450", picture: PICTURES.ride, art: <Unicorn width={170} style={{ position: "absolute", left: 115, top: 120 }} /> },
          { id: "slide", clip: "uni-slide", label: "Rutschen", color: "#1c5f86", picture: PICTURES.slide, art: <Animal kind="bunny" width={130} style={{ position: "absolute", left: 60, top: 30 }} /> },
        ]} />
      )}
      {place === "ride" && <Ride dress={dress} onAll={end} />}
      {place === "slide" && <SlideDown dress={dress} onAll={end} />}
    </StoryFrame>
  )
}
