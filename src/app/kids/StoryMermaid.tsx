// src/app/kids/StoryMermaid.tsx
// Story 4 "Das Meermädchen": Nila has lost her pearl necklace.
//
//   how? ─ boat: add up the fish ───┐
//        └ dive: find five shells ┴→ treasure chest: three locks → string the pearls
//   → what now? ─ music on the shells
//               └ splash: pop the bubbles
"use client"

import { useState, type MouseEvent } from "react"
import { Animal } from "./Animals"
import { bell, fanfare, note, say } from "./sound"
import { Mermaid, Princess, type Dress } from "./StoryFigures"
import { nearAnswers } from "@/lib/kidsPuzzles"
import { LetterLock, lockClips } from "./StoryLetters"
import { Choice, GLOW, StoryFrame, right, shuffled, useAll, useMisses, useStory, type Look, type StoryProps } from "./StoryParts"
import { Boat, Bubble, Chest, Fish, KeyShape, PICTURES, SHAPES, SHAPE_NAMES, SeaTop, Shape, Shell, Underwater, Weed, type ShapeName } from "./StoryWorlds"
import styles from "./kids.module.css"
import { INK, Scene, at, useRun } from "./ui"

type Place = "how" | "boat" | "dive" | "chest" | "pearls" | "next" | "music" | "splash"
type PuzzleProps = { dress: Dress; onSolved: () => void }
type HardProps = PuzzleProps & { hard: boolean }

const TOP = "linear-gradient(#a9e2f5 50%, #3a98c7 50%)"
const SEA = "linear-gradient(#4aa9d8 50%, #e2c27e 50%)"
const LOOK: Record<Place, Look> = {
  how: ["Wie suchen wir die Kette?", INK, TOP],
  boat: ["Wie viele sind es zusammen?", INK, TOP],
  dive: ["Such die fünf Muscheln!", "#fff", SEA],
  chest: ["Welcher Schlüssel passt?", "#fff", SEA],
  pearls: ["Welche Perle kommt jetzt?", "#fff", SEA],
  next: ["Was machen wir jetzt?", "#fff", SEA],
  music: ["Tipp auf die Muscheln!", "#fff", SEA],
  splash: ["Lass die Blasen platzen!", "#fff", SEA],
}
/** How Katja helps when it doesn't go on */
const TIPS: Partial<Record<Place, string | null>> = { how: "mila-pick", boat: "mila-fish", chest: "mila-key", pearls: "mila-row", next: "mila-pick" }
const ROUNDS = 3
/** Opens the chest the second time */
const SECRET = ["FISCH"]

// ── Boat: add up two groups of fish ──

/** [left, right, three answers]; the sums grow from round to round */
const sum = (round: number, hard: boolean) => {
  const a = (hard ? 3 : 1) + Math.floor(Math.random() * 3) + (round === 2 ? 1 : 0)
  const b = (hard ? 2 : 1) + Math.floor(Math.random() * 2) + round
  return { a, b, answers: nearAnswers(a + b) }
}

function AddFish({ dress, hard, onSolved }: HardProps) {
  const [round, setRound] = useState(0)
  const [{ a, b, answers }, setTask] = useState(() => sum(0, hard))
  const [found, setFound] = useState(false)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const pick = async (e: MouseEvent<HTMLElement>, n: number) => {
    if (found) return
    if (n !== a + b) return miss(e)
    const wait = run.start()
    setFound(true)
    right()
    say(`n${n}`)
    await wait(1700)
    if (round + 1 === ROUNDS) return onSolved()
    setRound(round + 1)
    setTask(sum(round + 1, hard))
    setFound(false)
    clear()
  }
  const net = (count: number, x: number, color: string, dark: string) => (
    <div role="img" aria-label={`${count} Fische`} style={{ ...at(x, 160, 330, 230), borderRadius: 50, background: "rgba(255,255,255,.75)", display: "flex", flexWrap: "wrap", gap: 12, padding: 18, boxSizing: "border-box", alignContent: "center", justifyContent: "center" }}>
      {Array.from({ length: count }, (_, i) => <Fish key={i} color={color} dark={dark} size={hard ? 78 : 88} />)}
    </div>
  )
  return (
    <>
      <SeaTop />
      {net(a, 210, "#ff9d3c", "#e67a35")}
      <span style={{ ...at(540, 230, 100), textAlign: "center", fontSize: 90, lineHeight: 1, fontWeight: 700, color: INK }}>+</span>
      {net(b, 640, "#f583ad", "#d9628f")}
      {answers.map((n, i) => (
        <button key={n} type="button" onClick={(e) => void pick(e, n)}
          style={{ ...at(480 + i * 170, 450, 146, 146), borderRadius: 48, background: "#fff", color: "#1c5f86", fontSize: 84, lineHeight: 1, fontWeight: 700, boxShadow: "0 9px 0 rgba(43,26,61,.22)", ...((help || found) && n === a + b && GLOW) }}>{n}</button>
      ))}
      <div className={styles.rock} style={{ ...at(80, 480, 320, 320), transformOrigin: "50% 90%" }}>
        <Boat><div style={at(100, 0)}><Princess dress={dress} width={150} arm="up" /></div></Boat>
      </div>
      <div style={at(1000, 620)}><Animal kind="seal" width={150} /></div>
    </>
  )
}

// ── Dive: five shells hide behind the plants ──

const HIDEOUTS = [[90, 330], [270, 560], [330, 250], [520, 660], [560, 380], [760, 580], [800, 240], [980, 420], [930, 700]]
const SHELLS = 5

function FindShells({ dress, onSolved }: PuzzleProps) {
  const [spots] = useState(() => shuffled(HIDEOUTS.map((_, i) => i)).slice(0, SHELLS))
  const [found, setFound] = useState<number[]>([])
  const run = useRun()
  const take = async (i: number) => {
    if (found.includes(i)) return
    note(523 + found.length * 70, 0.3)
    say(`n${found.length + 1}`)
    setFound([...found, i])
    if (found.length + 1 < SHELLS) return
    const wait = run.start()
    await wait(1600)
    onSolved()
  }
  return (
    <>
      <Underwater />
      <div style={{ ...at(440, 270), pointerEvents: "none" }}><Princess dress={dress} width={130} arm="up" /><span style={at(-35, -50)}><Bubble size={200} /></span></div>
      {HIDEOUTS.map(([x, y], i) => !spots.includes(i) && (
        <svg key={i} width="80" height="80" viewBox="-20 -20 40 40" aria-hidden="true" style={at(x + 10, y + 6)}><path d="M0-17l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ff9d5c" stroke="#e67a35" strokeWidth="2" strokeLinejoin="round" /></svg>
      ))}
      {spots.map((i) => {
        const n = found.indexOf(i)
        return (
          <button key={i} type="button" aria-label="Muschel" aria-pressed={n >= 0} onClick={() => void take(i)} className={styles.fly}
            style={{ ...at(n >= 0 ? 385 + n * 84 : HIDEOUTS[i][0], n >= 0 ? 104 : HIDEOUTS[i][1], 100, 96), background: "transparent", display: "grid", placeItems: "center" }}>
            <Shell size={n >= 0 ? 74 : 92} />
          </button>
        )
      })}
      <div style={{ ...at(0, 0), pointerEvents: "none" }}>
        <Scene>
          {HIDEOUTS.map(([x, y], i) => <Weed key={i} x={x + (i % 2 ? 30 : 58)} y={y + 112} scale={0.85} fill={i % 3 ? "#2c8a63" : "#3aa978"} />)}
        </Scene>
      </div>
    </>
  )
}

// ── Treasure chest: the key's shape has to match the lock ──

const TILT = [-24, 18, -12, 28]

function Locks({ dress, onSolved }: PuzzleProps) {
  const [locks] = useState(() => shuffled(SHAPE_NAMES).slice(0, ROUNDS))
  const [keys, setKeys] = useState(() => shuffled(SHAPE_NAMES))
  const [open, setOpen] = useState(0)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const lock: ShapeName | undefined = locks[open]
  const turn = async (e: MouseEvent<HTMLElement>, key: ShapeName) => {
    if (!lock) return
    if (key !== lock) return miss(e)
    right()
    setOpen(open + 1)
    setKeys(keys.filter((k) => k !== key))
    clear()
    if (open + 1 < locks.length) return
    const wait = run.start()
    await wait(300)
    fanfare()
    await wait(1700)
    onSolved()
  }
  return (
    <>
      <Underwater />
      <div style={at(420, 210)}><Chest size={340} open={!lock} /></div>
      {locks.map((kind, i) => (
        <div key={kind} style={{ ...at(424 + i * 116, 354, 100, 110), borderRadius: 26, boxSizing: "border-box", border: `6px solid ${i === open ? "#ffc93c" : "#8a5227"}`, display: lock ? "grid" : "none", placeItems: "center", background: i < open ? "#8fd19a" : "#f7e3b8" }}>
          <Shape kind={kind} size={66} fill={i < open ? "#fff" : "#4a2b12"} />
        </div>
      ))}
      {keys.map((kind, i) => (
        <button key={kind} type="button" aria-label={`Schlüssel mit ${SHAPES[kind].name}`} onClick={(e) => void turn(e, kind)}
          style={{ ...at(290 + (i % 3) * 210, 580 + Math.floor(i / 3) * 110, 196, 104), borderRadius: 40, background: "rgba(255,255,255,.8)", display: "grid", placeItems: "center", ...(help && kind === lock && GLOW) }}>
          <span style={{ transform: `rotate(${TILT[i % 4] / 2}deg)` }}><KeyShape kind={kind} size={160} /></span>
        </button>
      ))}
      <div style={at(40, 380)}><Princess dress={dress} width={210} arm="up" /></div>
      <div style={at(930, 370)}><Mermaid width={220} /></div>
    </>
  )
}

// ── Necklace: go on with the pattern ──

const PEARLS = [{ name: "Große rosa Perle", color: "#ff8fb3", size: 74 }, { name: "Kleine weiße Perle", color: "#fff", size: 50 }, { name: "Große lila Perle", color: "#b98ae0", size: 74 }, { name: "Kleine gelbe Perle", color: "#ffd23f", size: 50 }]
const THREAD = 9
const spot = (i: number) => [300 + i * 72, 220 + 170 * (1 - ((i - 4) / 4) ** 2)]

function Pearl({ kind }: { kind: number }) {
  const { color, size } = PEARLS[kind]
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="30" cy="30" r="28" fill={color} stroke="rgba(43,26,61,.25)" strokeWidth="2" />
      <path d="M14 26a18 18 0 0 1 13-13" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".9" />
    </svg>
  )
}

function Necklace({ dress, hard, onSolved }: HardProps) {
  const given = hard ? 5 : 6
  const [{ row, choices }] = useState(() => {
    const kinds = shuffled([0, 1, 2, 3]).slice(0, 3)
    const pattern = shuffled(hard ? ["AABC", "ABAC", "ABBC"] : ["ABC", "AAB", "ABB"])[0]
    return { row: Array.from({ length: THREAD }, (_, i) => kinds["ABC".indexOf(pattern[i % pattern.length])]), choices: shuffled(kinds) }
  })
  const [strung, setStrung] = useState(given)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const string = async (e: MouseEvent<HTMLElement>, kind: number) => {
    if (strung === THREAD) return
    if (kind !== row[strung]) return miss(e)
    right()
    setStrung(strung + 1)
    clear()
    if (strung + 1 < THREAD) return
    const wait = run.start()
    await wait(500)
    fanfare()
    await wait(1700)
    onSolved()
  }
  const done = strung === THREAD
  return (
    <>
      <Underwater />
      <svg width="1180" height="820" viewBox="0 0 1180 820" aria-hidden="true" style={at(0, 0)}><path d={`M250 130${row.map((_, i) => `L${spot(i).join(" ")}`).join("")}L930 130`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {row.map((kind, i) => {
        const [x, y] = spot(i)
        return (
          <div key={i} style={{ ...at(x - 40, y - 40, 80, 80), display: "grid", placeItems: "center" }}>
            {i < strung ? <span className={i >= given ? styles.pop : undefined}><Pearl kind={kind} /></span>
              : <span style={{ width: 58, height: 58, boxSizing: "border-box", borderRadius: 29, border: `5px dashed ${i === strung ? "#ffc93c" : "#fff"}`, background: "#2f8fc4" }} />}
          </div>
        )
      })}
      {!done && choices.map((kind, i) => (
        <button key={kind} type="button" aria-label={PEARLS[kind].name} onClick={(e) => void string(e, kind)}
          style={{ ...at(365 + i * 160, 520, 130, 130), borderRadius: 65, background: "rgba(255,255,255,.55)", display: "grid", placeItems: "center", ...(help && kind === row[strung] && GLOW) }}>
          <Pearl kind={kind} />
        </button>
      ))}
      <div style={at(40, 400)}><Princess dress={dress} width={210} arm="up" /></div>
      <div style={at(930, 370)}><Mermaid width={220} pearls={done} /></div>
    </>
  )
}

// ── Endings ──

const TONES: [number, string, string][] = [[523, "#e8465a", "#b52f42"], [587, "#ff9d3c", "#e67a35"], [659, "#ffd23f", "#e0a51f"], [784, "#4fb878", "#2c8a63"], [880, "#b98ae0", "#8a5bd0"]]
const TAPS = 12

function Music({ dress, finished, onAll }: { dress: Dress; finished: boolean; onAll: () => void }) {
  const [taps, setTaps] = useState(0)
  const play = (freq: number) => {
    bell(freq)
    setTaps(taps + 1)
    if (taps + 1 === TAPS && !finished) onAll()
  }
  const animationPlayState = taps ? "running" : "paused"
  return (
    <>
      <Underwater />
      <div className={styles.party} style={{ ...at(270, 220), animationPlayState }}><Princess dress={dress} width={200} arm="up" /></div>
      <div className={styles.party} style={{ ...at(490, 210), animationDelay: "-.3s", animationPlayState }}><Mermaid width={220} pearls /></div>
      <div className={styles.party} style={{ ...at(740, 300), animationDelay: "-.5s", animationPlayState }}><Animal kind="seal" width={200} /></div>
      {TONES.map(([freq, color, dark], i) => (
        <button key={freq} type="button" aria-label={`Muschel ${i + 1}`} onClick={() => play(freq)} className={styles.press}
          style={{ ...at(180 + i * 168, 590 + (i % 2) * 24, 156, 150), background: "transparent", display: "grid", placeItems: "center" }}>
          <Shell size={150} color={color} dark={dark} />
        </button>
      ))}
    </>
  )
}

const BUBBLES = [[120, 180, 130], [300, 420, 110], [150, 590, 120], [420, 160, 120], [700, 170, 110], [800, 450, 130], [980, 210, 140], [960, 610, 120]]
const SWIMMERS = [["#ff9d3c", "#e67a35"], ["#f583ad", "#d9628f"], ["#ffd23f", "#e0a51f"], ["#8fd19a", "#4fb878"]]

function Splash({ dress, onAll }: { dress: Dress; onAll: () => void }) {
  const { done, tap } = useAll(BUBBLES.length, onAll)
  return (
    <>
      <Underwater />
      <div className={styles.party} style={at(440, 330)}><Princess dress={dress} width={150} arm="up" /></div>
      <div className={styles.party} style={{ ...at(590, 320), animationDelay: "-.4s" }}><Mermaid width={180} pearls /></div>
      <div style={at(500, 640)}><Animal kind="seal" width={150} /></div>
      {BUBBLES.map(([x, y, size], i) => {
        const [color, dark] = SWIMMERS[i % 4]
        const free = done.includes(i)
        return (
          <button key={x} type="button" aria-label={`Blase ${i + 1}`} aria-pressed={free} onClick={() => tap(i)} style={{ ...at(x, y, size, size), background: "transparent", display: "grid", placeItems: "center" }}>
            <span className={free ? styles.party : undefined}><Fish color={color} dark={dark} size={free ? 110 : 66} /></span>
            {!free && <span style={at(0, 0)}><Bubble size={size} /></span>}
          </button>
        )
      })}
    </>
  )
}

export function StoryMermaid({ dress, hard, onDone, ...frame }: StoryProps) {
  const story = useStory<Place>(hard ? { ...TIPS, chest: null } : TIPS, "how", "sea-start")
  const { place, go } = story
  const end = () => void story.finish("sea-end", onDone)
  const chest = () => go("chest", ...(hard ? ["sea-lock", ...lockClips(SECRET[0])] : ["sea-chest"]))
  const opened = () => go("pearls", "sea-pearls")
  return (
    <StoryFrame look={hard && place === "chest" ? ["Wie heißt das Zauberwort?", "#fff", SEA] : LOOK[place]} endTitle="Nila freut sich so!" story={story} {...frame}>
      {place === "how" && (
        <>
          <SeaTop />
          <div style={at(300, 590)}><Princess dress={dress} width={150} arm="up" /></div>
          <div style={at(478, 400)}><Mermaid width={226} /></div>
          <Choice onPick={(id) => go(id, id === "boat" ? "sea-fish" : "sea-shells")} options={[
            { id: "boat", clip: "sea-boat", label: "Boot", color: "#8a2450", picture: PICTURES.boat },
            { id: "dive", clip: "sea-dive", label: "Tauchen", color: "#1c5f86", picture: PICTURES.dive },
          ]} />
        </>
      )}
      {place === "boat" && <AddFish dress={dress} hard={hard} onSolved={chest} />}
      {place === "dive" && <FindShells dress={dress} onSolved={chest} />}
      {place === "chest" && (hard ? (
        <LetterLock words={SECRET} dress={dress} tell={(...clips) => go("chest", ...clips)} onSolved={opened}>
          <Underwater />
          <div style={at(1036, 420)}><Mermaid width={130} /></div>
        </LetterLock>
      ) : <Locks dress={dress} onSolved={opened} />)}
      {place === "pearls" && <Necklace dress={dress} hard={hard} onSolved={() => go("next", "sea-next", "story-next")} />}
      {place === "next" && (
        <>
          <Underwater />
          <div style={at(300, 590)}><Princess dress={dress} width={150} arm="up" /></div>
          <div style={at(478, 400)}><Mermaid width={226} pearls /></div>
          <Choice onPick={(id) => go(id, id === "music" ? "sea-play" : "sea-bubbles")} options={[
            { id: "music", clip: "sea-music", label: "Musik", color: "#3b1859", picture: PICTURES.music },
            { id: "splash", clip: "sea-splash", label: "Planschen", color: "#1c5f86", picture: PICTURES.splash },
          ]} />
        </>
      )}
      {place === "music" && <Music dress={dress} finished={story.finished} onAll={end} />}
      {place === "splash" && <Splash dress={dress} onAll={end} />}
    </StoryFrame>
  )
}
