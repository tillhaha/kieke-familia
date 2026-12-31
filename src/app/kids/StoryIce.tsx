// src/app/kids/StoryIce.tsx
// Story 6 "Der Eispalast": a baby seal has lost its way. The hardest one: thinking ahead,
// mirror images, remembering a tune, first times sums and pairs.
//
//   lake: slide to the seal → way? ─ flakes: which half fits? ─┐
//                                  └ bells: play the tune ─────┴→ scales: penguins and fish
//   → pairs at the gate (numbers, then letters) → secret word → mama! → what now? ─ sled: ride down
//                                                                       └ lights: colour the sky
"use client"

import { useEffect, useState, type MouseEvent } from "react"
import { BELLS, DIRECTIONS, ROUNDS, bellTune, brokenFlake, iceLake, pairCards, scalesTask, slide, slideWay, type PairCard } from "@/lib/kidsPuzzles"
import { Animal } from "./Animals"
import { useHelp } from "./help"
import { bell, clipLength, fanfare, note, say } from "./sound"
import { Princess, type Dress } from "./StoryFigures"
import { AURORA, BELL_COLORS, BellArch, CardBack, FROST_CARDS, FlakeForest, HalfFlake, IceBell, IceLake, PalaceGate, PalaceHall, SLED_STOPS, Sled, SledHill, SnowLand, SnowNight, Snowball, Stars } from "./StoryFrost"
import { LetterLock, lockClips } from "./StoryLetters"
import { Choice, GLOW, Rounds, StoryFrame, right, shuffled, useMisses, useStory, type Look, type StoryProps } from "./StoryParts"
import { Fish } from "./StoryWorlds"
import { Glyph } from "./Trace"
import { WORDS, wordClip } from "./Words"
import styles from "./kids.module.css"
import { INK, at, useRun } from "./ui"

const SECRETS = ["MOND", "STERN"]
const SECRET_HARD = "SCHNEE"

type Place = "lake" | "way" | "flakes" | "bells" | "scales" | "pairs" | "door" | "found" | "next" | "sled" | "lights"
/** `more` = 1 the second time: every puzzle starts one step harder. `tell` says something the speaker button then repeats */
type PuzzleProps = { dress: Dress; more: number; tell: (...clips: string[]) => void; onSolved: () => void }

const SNOW = "linear-gradient(#a9d8f0 50%, #d3e9f6 50%)"
const LOOK: Record<Place, Look> = {
  lake: ["Rutsch zum Robbenbaby!", INK, SNOW],
  way: ["Wie kommen wir zum Palast?", INK, SNOW],
  flakes: ["Welche Hälfte passt?", INK, SNOW],
  bells: ["Spiel das Lied nach!", INK, SNOW],
  scales: ["Wie viele Fische?", INK, SNOW],
  pairs: ["Was gehört zusammen?", INK, SNOW],
  door: ["Wie heißt das Zauberwort?", INK, SNOW],
  found: ["Die Eiskönigin!", INK, "linear-gradient(#8ec9e8 50%, #c4e6f5 50%)"],
  next: ["Was machen wir jetzt?", INK, "linear-gradient(#8ec9e8 50%, #c4e6f5 50%)"],
  sled: ["Los geht's!", INK, SNOW],
  lights: ["Mach den Himmel bunt!", "#fff", "linear-gradient(#1d1b4b 50%, #aebfe4 50%)"],
}
/** How Katja helps when it doesn't go on; null = the puzzle does it, because it depends on the task */
const TIPS: Partial<Record<Place, string | null>> = { lake: "mila-ice", way: "mila-pick", flakes: "mila-half", bells: null, scales: "mila-scales", pairs: "mila-pairs", door: null, next: "mila-pick" }

const KEY = { background: "#fff", boxShadow: "0 9px 0 rgba(43,26,61,.22)", display: "grid", placeItems: "center" } as const

// ── Lake: she slides on until something stops her ──

const ARROW_NAMES = ["nach oben", "nach rechts", "nach unten", "nach links"]
/** So many slides more than needed, then the next arrow lights up */
const DETOUR = 4

function Lake({ dress, more, tell, onSolved }: PuzzleProps) {
  const [round, setRound] = useState(0)
  const [ice, setIce] = useState(() => iceLake(more))
  const [cell, setCell] = useState(ice.start)
  const [moves, setMoves] = useState(0)
  const [sliding, setSliding] = useState(0)
  const run = useRun()
  const { w, h, goal, blocks } = ice
  const size = Math.min(700 / w, 540 / h)
  const there = cell === goal
  const way = slideWay(ice, cell) ?? []
  const help = moves >= (slideWay(ice, ice.start)?.length ?? 0) + DETOUR
  const spot = (i: number) => [(i % w) * size, Math.floor(i / w) * size]

  const go = async (direction: number) => {
    if (sliding || there) return
    const to = slide(ice, cell, direction)
    setMoves(moves + 1)
    if (to === cell) return note(220, 0.16)
    const wait = run.start()
    const ms = 160 * Math.abs(to % w - cell % w + Math.floor(to / w) - Math.floor(cell / w)) + 120
    note(700, ms / 1000, "sine", 0.1)
    setSliding(ms)
    setCell(to)
    await wait(ms)
    setSliding(0)
    if (to !== goal) return note(330, 0.15)
    right()
    await wait(1300)
    if (round + 1 === ROUNDS) return onSolved()
    const next = iceLake(round + 1 + more)
    setRound(round + 1)
    setIce(next)
    setCell(next.start)
    setMoves(0)
    tell("ice-away")
  }
  /** A tap on the ice works like the arrow that points there */
  const tap = (e: MouseEvent<HTMLElement>) => {
    if (!e.detail) return
    const [x, y] = spot(cell)
    const [dx, dy] = [e.nativeEvent.offsetX - x - size / 2, e.nativeEvent.offsetY - y - size / 2]
    if (Math.max(Math.abs(dx), Math.abs(dy)) < size / 2) return
    void go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0)
  }
  const [mx, my] = spot(cell)
  const [gx, gy] = spot(goal)
  return (
    <>
      <IceLake />
      <Rounds done={round + (there && !sliding ? 1 : 0)} />
      <button type="button" aria-label="Eis" key={round} onClick={tap}
        style={{ ...at(430 - (w * size) / 2, 478 - (h * size) / 2, w * size, h * size), borderRadius: 30, background: "#9fd4ee", boxShadow: "0 0 0 12px #fff, 0 14px 0 12px #5aa5d0" }}>
        {Array.from({ length: w * h }, (_, i) => (i % w + Math.floor(i / w)) % 2 ? null : <span key={i} style={{ ...at(spot(i)[0], spot(i)[1], size, size), borderRadius: 22, background: "#86c5e5", pointerEvents: "none" }} />)}
        {blocks.map((i) => <span key={i} style={{ ...at(spot(i)[0] + size * 0.08, spot(i)[1] + size * 0.06), pointerEvents: "none" }}><Snowball size={size * 0.84} /></span>)}
        <span className={there && !sliding ? styles.pop : undefined} style={{ ...at(gx + size * 0.1 + (there && !sliding ? size * 0.2 : 0), gy + size * 0.08), pointerEvents: "none" }}><Animal kind="seal" width={size * 0.8} /></span>
        <span style={{ ...at(0, 0), transform: `translate(${mx + size * 0.2 - (there ? size * 0.22 : 0)}px, ${my + size * 0.02}px)`, transition: `transform ${sliding || 1}ms linear`, pointerEvents: "none" }}><Princess dress={dress} width={size * 0.6} arm="up" /></span>
      </button>
      {DIRECTIONS.map(([dx, dy], d) => (
        <button key={d} type="button" aria-label={ARROW_NAMES[d]} onClick={() => void go(d)}
          style={{ ...at(978 + dx * 118 - 58, 478 + dy * 118 - 58, 116, 116), ...KEY, borderRadius: 40, ...(help && !sliding && way[0] === d && GLOW) }}>
          <svg width="70" height="70" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${d * 90}deg)` }}><path d="M12 21V5M5 11.500L12 4.500l7 7" fill="none" stroke="#1f6fa3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      ))}
    </>
  )
}

// ── Forest of snowflakes: the other half ──

const DISK = 380
function Flakes({ dress, more, onSolved }: PuzzleProps) {
  const [round, setRound] = useState(0)
  const [{ flake, answers }, setTask] = useState(() => brokenFlake(more))
  const [whole, setWhole] = useState(false)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const fits = (i: number) => answers[i].join() === flake.join()

  const pick = async (e: MouseEvent<HTMLElement>, i: number) => {
    if (whole) return
    if (!fits(i)) return miss(e)
    const wait = run.start()
    setWhole(true)
    right()
    await wait(1700)
    if (round + 1 === ROUNDS) return onSolved()
    setRound(round + 1)
    setTask(brokenFlake(round + 1 + more))
    setWhole(false)
    clear()
  }
  return (
    <>
      <FlakeForest />
      <Rounds done={round + (whole ? 1 : 0)} />
      <div role="img" aria-label="Zerbrochene Schneeflocke" style={{ ...at(590 - DISK / 2, 166, DISK, DISK), borderRadius: "50%", background: "#2f7fb5", boxShadow: "0 0 0 10px #fff, 0 12px 0 10px #7fb9dc" }}>
        <div style={at(30, 30)}><HalfFlake flake={flake} side="left" height={DISK - 60} /></div>
        {whole ? <div className={styles.pop} style={{ ...at(DISK / 2, 30), transformOrigin: "0 50%" }}><HalfFlake flake={flake} side="right" height={DISK - 60} /></div>
          : <div style={{ ...at(DISK / 2 + 12, 34, DISK / 2 - 46, DISK - 68), boxSizing: "border-box", border: "7px dashed #a9d8f0", borderLeft: 0, borderRadius: "0 160px 160px 0", display: "grid", placeItems: "center", color: "#fff", fontSize: 96, fontWeight: 700 }}>?</div>}
      </div>
      <div style={at(64, 380)}><Princess dress={dress} width={200} arm="up" /></div>
      <div style={at(930, 480)}><Animal kind="seal" width={190} /></div>
      {answers.map((a, i) => (
        <button key={`${round}-${i}`} type="button" aria-label={fits(i) ? "Hälfte, die passt" : "Andere Hälfte"} onClick={(e) => void pick(e, i)}
          style={{ ...at(590 + (i - (answers.length - 1) / 2) * 152 - 70, 574, 140, 222), ...KEY, background: "#2f7fb5", borderRadius: "20px 70px 70px 20px", ...((help || whole) && fits(i) && GLOW) }}>
          <HalfFlake flake={a} side="right" height={198} />
        </button>
      ))}
    </>
  )
}

// ── Ice bells: the tune gets longer ──

const PITCH = [523, 659, 784, 1047]
function Bells({ dress, more, tell, onSolved }: PuzzleProps) {
  const [tune] = useState(() => bellTune(ROUNDS + 1 + more))
  const [round, setRound] = useState(0)
  const [played, setPlayed] = useState(0)
  const [lit, setLit] = useState<number | null>(null)
  const [listening, setListening] = useState(true)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const length = round + 2 + more
  useHelp(listening ? null : ["mila-bells"])

  /** Plays the tune after `clips` have been said */
  const perform = async (count: number, ...clips: string[]) => {
    const wait = run.start()
    setListening(true)
    setPlayed(0)
    for (const clip of clips) await wait((await clipLength(clip)) * 1000)
    await wait(500)
    for (const b of tune.slice(0, count)) {
      setLit(b)
      bell(PITCH[b])
      await wait(520)
      setLit(null)
      await wait(180)
    }
    setListening(false)
  }
  useEffect(() => {
    void perform(length, "ice-listen")
    return run.stop
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the bells appear
  }, [])

  const tap = async (e: MouseEvent<HTMLElement>, b: number) => {
    if (listening) return
    bell(PITCH[b])
    if (b !== tune[played]) {
      miss(e)
      return perform(length, help ? "story-again" : "help-glow")
    }
    const wait = run.start()
    setLit(b)
    setPlayed(played + 1)
    if (played + 1 === length) setListening(true)
    await wait(260)
    setLit(null)
    if (played + 1 < length) return
    await wait(300)
    right()
    await wait(1100)
    if (round + 1 === ROUNDS) return onSolved()
    setRound(round + 1)
    clear()
    tell("ice-longer")
    await perform(length + 1, "ice-longer")
  }
  const solved = played === length
  return (
    <>
      <BellArch />
      <Rounds done={round + (solved ? 1 : 0)} />
      {Array.from({ length: BELLS }, (_, b) => (
        <button key={b} type="button" aria-label={`${BELL_COLORS[b][2]} Glocke`} aria-pressed={lit === b} onClick={(e) => void tap(e, b)}
          style={{ ...at(272 + b * 164, 236, 144, 230), background: "transparent", borderRadius: 60, display: "grid", placeItems: "center", transformOrigin: "50% 0", transform: lit === b ? "rotate(7deg) scale(1.08)" : undefined, transition: "transform .12s", ...(help && !listening && b === tune[played] && GLOW) }}>
          <IceBell index={b} width={128} lit={lit === b} />
        </button>
      ))}
      {/* One dot for every note of the tune */}
      <div role="img" aria-label={`${played} von ${length} Tönen`} style={{ ...at(590 - length * 29, 502, length * 58, 60), display: "flex", justifyContent: "space-around", alignItems: "center", borderRadius: 30, background: "#2f7fb5" }}>
        {Array.from({ length }, (_, i) => <span key={i} style={{ width: 32, height: 32, borderRadius: "50%", background: i < played ? BELL_COLORS[tune[i]][0] : "#a9d8f0" }} />)}
      </div>
      <div style={at(100, 480)}><Princess dress={dress} width={200} arm="up" /></div>
      <div style={at(880, 560)}><Animal kind="seal" width={200} /></div>
      <button type="button" aria-label="Noch mal hören" disabled={listening} onClick={() => void perform(length)}
        style={{ ...at(530, 610, 120, 120), ...KEY, borderRadius: 60, opacity: listening ? 0.45 : 1 }}>
        <svg width="70" height="70" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#1f6fa3" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round"><path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400" /><path d="M20 3v5h-5" /></svg>
      </button>
    </>
  )
}

// ── Magic scales: a penguin is as heavy as so many fish ──

const Penguin = ({ width }: { width: number }) => (
  <div style={{ width, height: width }}><div style={{ width: 280, transform: `scale(${width / 280})`, transformOrigin: "0 0" }}>{WORDS.P.picture}</div></div>
)
const OneFish = ({ size }: { size: number }) => <Fish color="#ff9d3c" dark="#e67a35" size={size} />

const taskClips = ({ each, penguins }: ReturnType<typeof scalesTask>) => ["ice-one", `n${each}`, "ice-penguins", `n${penguins}`, "ice-fish"]
/** Half the beam, and how far it tips at most */
const BEAM = 280
const TIP = 9

function Scales({ dress, more, tell, first, onSolved }: PuzzleProps & { first: ReturnType<typeof scalesTask> }) {
  const [round, setRound] = useState(0)
  const [task, setTask] = useState(first)
  /** What lies on the right side */
  const [load, setLoad] = useState(0)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const { each, penguins, fish, answers } = task
  const even = load === fish
  const tip = Math.max(-TIP, Math.min(TIP, (load - fish) * 4))
  const drop = Math.sin((tip * Math.PI) / 180) * BEAM

  const pick = async (e: MouseEvent<HTMLElement>, n: number) => {
    if (load) return
    const wait = run.start()
    setLoad(n)
    if (n !== fish) {
      miss(e)
      await wait(1900)
      return setLoad(0)
    }
    right()
    say(`n${n}`)
    await wait(2200)
    if (round + 1 === ROUNDS) return onSolved()
    const next = scalesTask(round + 1 + more)
    setRound(round + 1)
    setTask(next)
    setLoad(0)
    clear()
    tell(...taskClips(next))
  }
  const pan = (side: -1 | 1, y: number, label: string, things: React.ReactNode) => (
    <div role="img" aria-label={label} style={{ ...at(590 + side * BEAM - 170, 330, 340, 250), transform: `translateY(${y}px)`, transition: "transform .7s ease-in-out" }}>
      <svg width="340" height="250" viewBox="0 0 340 250" aria-hidden="true" style={at(0, 0)}><path d="M170 0L24 196M170 0l146 196" stroke="#5aa5d0" strokeWidth="6" /><path d="M6 194h328q-20 50-90 50H96q-70 0-90-50z" fill="#7c5cc4" /><path d="M6 194h328l-6 14H12z" fill="#a78be0" /></svg>
      <div style={{ ...at(46, 60, 248, 136), display: "flex", flexWrap: "wrap-reverse", justifyContent: "center", alignContent: "flex-start", gap: 2 }}>{things}</div>
    </div>
  )
  return (
    <>
      <SnowLand />
      <Rounds done={round + (even ? 1 : 0)} />
      <div role="img" aria-label={`1 Pinguin wiegt so viel wie ${each} Fische`} style={{ ...at(590 - 260, 166, 520, 124), borderRadius: 62, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 76, lineHeight: 1, fontWeight: 700, color: "#1f6fa3" }}>
        <Penguin width={96} /><span>=</span>{Array.from({ length: each }, (_, i) => <OneFish key={i} size={each > 4 ? 56 : 66} />)}
      </div>
      <svg width="1180" height="820" viewBox="0 0 1180 820" aria-hidden="true" style={at(0, 0)}>
        <path d="M576 330h28v262h-28z" fill="#5aa5d0" /><path d="M470 612q120-50 240 0v14H470z" fill="#3b84b3" />
        <g style={{ transform: `rotate(${tip}deg)`, transformOrigin: "590px 330px", transition: "transform .7s ease-in-out" }}><path d={`M${590 - BEAM - 12} 319h${2 * BEAM + 24}v22H${590 - BEAM - 12}z`} fill="#3b84b3" /></g>
        <circle cx="590" cy="330" r="26" fill={even ? "#ffc93c" : "#fff"} stroke="#3b84b3" strokeWidth="8" />
      </svg>
      {pan(-1, -drop, `${penguins} Pinguine`, Array.from({ length: penguins }, (_, i) => <Penguin key={i} width={penguins > 2 ? 78 : 92} />))}
      {pan(1, drop, load ? `${load} Fische` : "Leere Schale", Array.from({ length: load }, (_, i) => <span key={i} className={styles.pop}><OneFish size={56} /></span>))}
      <div style={at(30, 590)}><Princess dress={dress} width={146} arm="up" /></div>
      <div style={at(990, 640)}><Animal kind="seal" width={150} /></div>
      {answers.map((n, i) => (
        <button key={n} type="button" onClick={(e) => void pick(e, n)}
          style={{ ...at(347 + i * 170, 646, 146, 140), ...KEY, borderRadius: 48, color: "#1f6fa3", fontSize: 84, lineHeight: 1, fontWeight: 700, ...((help || even) && n === fish && GLOW) }}>{n}</button>
      ))}
    </>
  )
}

// ── Pairs at the gate: numbers and stars, then letters and pictures ──

type Card = PairCard<number> | PairCard<string>
/** Only letters whose word Katja says on its own (`is-…`); C sounds like K */
const PAIR_LETTERS = [..."HUTEISBKLMRONFD"]
const deal = (round: number, more: number): Card[] => {
  const pairs = 4 + more
  if (round) return pairCards(PAIR_LETTERS, pairs)
  return pairCards(more ? [4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6], pairs)
}
/** After so many wrong pairs the partner of an open card lights up */
const TRIES = 5

function Pairs({ dress, more, tell, onSolved }: PuzzleProps) {
  const [round, setRound] = useState(0)
  const [cards, setCards] = useState(() => deal(0, more))
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<number[]>([])
  const [wrong, setWrong] = useState(0)
  const run = useRun()
  const columns = cards.length / 2
  const partner = open.length === 1 ? cards.findIndex((c, i) => i !== open[0] && c.value === cards[open[0]].value) : -1

  const turn = async (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(i)) return
    const { value, side } = cards[i]
    note(620, 0.12)
    if (typeof value === "number") say(`n${value}`)
    else if (side) say(`is-${value.toLowerCase()}`)
    if (!open.length) return setOpen([i])
    const wait = run.start()
    setOpen([...open, i])
    if (i !== partner) {
      setWrong(wrong + 1)
      await wait(1700)
      return setOpen([])
    }
    await wait(350)
    right()
    const all = [...found, ...open, i]
    setFound(all)
    setOpen([])
    if (typeof value === "string") say(wordClip(value))
    if (all.length < cards.length) return
    await wait(typeof value === "string" ? (await clipLength(wordClip(value))) * 1000 : 700)
    fanfare()
    await wait(1500)
    if (round) return onSolved()
    setRound(1)
    setCards(deal(1, more))
    setFound([])
    setWrong(0)
    tell("ice-letters")
  }
  const face = ({ value, side }: Card) =>
    typeof value === "number" ? (side ? <Stars count={value} size={132} /> : <span style={{ fontSize: 116, lineHeight: 1, fontWeight: 700, color: "#1f6fa3" }}>{value}</span>)
      : side ? <span style={{ width: 130, height: 130 }}><span style={{ display: "grid", placeItems: "center", width: 280, height: 280, transform: "scale(.464)", transformOrigin: "0 0" }}>{WORDS[value].picture}</span></span>
        : <Glyph text={value} height={116} color="#54267a" />
  const faceName = ({ value, side }: Card) => (typeof value === "number" ? (side ? `${value} Sterne` : `Zahl ${value}`) : side ? WORDS[value].word : `Buchstabe ${value}`)
  return (
    <>
      <PalaceGate />
      <Rounds done={round + (found.length === cards.length ? 1 : 0)} of={2} />
      {cards.map((card, i) => {
        const up = open.includes(i) || found.includes(i)
        return (
          <button key={`${round}-${i}`} type="button" aria-label={up ? faceName(card) : `Karte ${i + 1}`} data-pair={card.value} onClick={() => void turn(i)}
            style={{ ...at(590 + (i % columns - (columns - 1) / 2) * 172 - 78, 214 + Math.floor(i / columns) * 196, 156, 180), borderRadius: 34, display: "grid", placeItems: "center", background: up ? "#fff" : "#7c5cc4", boxShadow: found.includes(i) ? "0 0 0 7px #ffc93c" : "0 0 0 5px #fff, 0 9px 0 5px rgba(43,26,61,.2)", ...(wrong >= TRIES && i === partner && GLOW) }}>
            {up ? <span className={styles.pop} style={{ display: "grid", placeItems: "center" }}>{face(card)}</span> : <CardBack size={104} />}
          </button>
        )
      })}
      <div style={at(215, 604)}><Princess dress={dress} width={140} arm="up" /></div>
      <div style={at(800, 640)}><Animal kind="seal" width={160} /></div>
    </>
  )
}

// ── Endings ──

function Ride({ dress, finished, onAll }: { dress: Dress; finished: boolean; onAll: () => void }) {
  const [stop, setStop] = useState(0)
  const go = () => {
    const next = (stop + 1) % SLED_STOPS.length
    note([523, 587, 659, 698, 784, 880][next], 0.5)
    setStop(next)
    if (next === SLED_STOPS.length - 1 && !finished) onAll()
  }
  const [x, y, tilt] = SLED_STOPS[stop]
  return (
    <>
      <SledHill />
      <button type="button" aria-label="Schlitten" onClick={go} className={stop ? styles.fly : undefined} style={{ ...at(x, y, 240, 240), background: "transparent" }}>
        <div style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "50% 97%", transition: "transform .7s" }}><Sled dress={dress} width={240} /></div>
      </button>
    </>
  )
}

const FADE = "linear-gradient(transparent, #000 30%, #000 70%, transparent)"
const BAND = "M20 420q-70-140 24-240T30 0h170q70 90-4 190t16 230z"
function Lights({ dress, finished, onAll }: { dress: Dress; finished: boolean; onAll: () => void }) {
  /** Colour of every part of the sky, -1 = still dark */
  const [colors, setColors] = useState(() => AURORA.map(() => -1))
  const tap = (i: number) => {
    bell([523, 587, 659, 784, 880][i])
    const next = colors.map((c, k) => (k === i ? (c < 0 ? i : (c + 1) % AURORA.length) : c))
    setColors(next)
    if (!finished && colors[i] < 0 && !next.includes(-1)) onAll()
  }
  return (
    <>
      <SnowNight />
      {colors.map((c, i) => (
        <button key={i} type="button" aria-label={`Himmel ${i + 1}`} aria-pressed={c >= 0} onClick={() => tap(i)} style={{ ...at(30 + i * 226, 130, 216, 350), background: "transparent" }}>
          <svg width="286" height="350" viewBox="-35 0 286 420" preserveAspectRatio="none" aria-hidden="true" style={{ ...at(-35, 0), pointerEvents: "none", maskImage: FADE, WebkitMaskImage: FADE }}>
            <path d={BAND} fill={c < 0 ? "#fff" : AURORA[c]} opacity={c < 0 ? 0.08 : 0.72} style={{ transition: "fill .6s, opacity .6s" }} stroke={c < 0 ? "#fff" : "none"} strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" />
          </svg>
        </button>
      ))}
      <div style={{ ...at(330, 520), pointerEvents: "none" }}><Princess dress={dress} width={184} arm="up" /></div>
      <div style={{ ...at(540, 560), pointerEvents: "none" }}><Animal kind="seal" wears="crown" width={250} /></div>
      <div style={{ ...at(790, 660), pointerEvents: "none" }}><Animal kind="seal" width={140} /></div>
    </>
  )
}

export function StoryIce({ dress, hard, onDone, ...frame }: StoryProps) {
  const story = useStory<Place>(TIPS, "lake", "ice-slide")
  const more = hard ? 1 : 0
  const [weights] = useState(() => scalesTask(more))
  const [secret] = useState(() => (hard ? SECRET_HARD : shuffled(SECRETS)[0]))
  const { place, go } = story
  const end = () => void story.finish("ice-end", onDone)
  const puzzle = { dress, more, tell: (...clips: string[]) => go(place, ...clips) }
  const toScales = () => {
    fanfare()
    go("scales", "ice-scales", ...taskClips(weights))
  }
  const family = (
    <>
      <PalaceHall />
      <div style={at(610, 330)}><Animal kind="seal" wears="crown" width={330} /></div>
      <div style={at(500, 560)}><Animal kind="seal" width={150} /></div>
    </>
  )

  return (
    <StoryFrame look={LOOK[place]} endTitle="Wieder zu Hause!" story={story} {...frame}>
      {place === "lake" && <Lake {...puzzle} onSolved={() => { fanfare(); go("way", "ice-way") }} />}
      {place === "way" && (
        <>
          <SnowLand />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
          <div style={at(690, 640)}><Animal kind="seal" width={150} /></div>
          <Choice onPick={(id) => go(id, id === "flakes" ? "ice-half" : "ice-listen")} options={[
            { id: "flakes", clip: "ice-flakes", label: "Schneeflocken", color: "#1f6fa3", picture: FROST_CARDS.flakes },
            { id: "bells", clip: "ice-bells", label: "Eisglocken", color: "#54267a", picture: FROST_CARDS.bells },
          ]} />
        </>
      )}
      {place === "flakes" && <Flakes {...puzzle} onSolved={toScales} />}
      {place === "bells" && <Bells {...puzzle} onSolved={toScales} />}
      {place === "scales" && <Scales {...puzzle} first={weights} onSolved={() => { fanfare(); go("pairs", "ice-pairs") }} />}
      {place === "pairs" && <Pairs {...puzzle} onSolved={() => go("door", "ice-gate", ...lockClips(secret))} />}
      {place === "door" && (
        <LetterLock words={[secret]} {...puzzle} onSolved={() => void story.pass("found", 7500, ["story-open", "ice-found"], "next", "story-next")}>
          <PalaceGate />
        </LetterLock>
      )}
      {place === "found" && (
        <>
          {family}
          <div style={at(200, 350)}><Princess dress={dress} width={270} arm="up" /></div>
        </>
      )}
      {place === "next" && (
        <>
          <PalaceHall />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
          <div style={at(690, 640)}><Animal kind="seal" width={150} /></div>
          <Choice onPick={(id) => go(id, id === "sled" ? "ice-ride" : "ice-sky")} options={[
            { id: "sled", clip: "ice-sled", label: "Schlitten", color: "#a3315f", picture: FROST_CARDS.sled },
            { id: "lights", clip: "ice-lights", label: "Polarlichter", color: "#1d1b4b", picture: FROST_CARDS.lights },
          ]} />
        </>
      )}
      {place === "sled" && <Ride dress={dress} finished={story.finished} onAll={end} />}
      {place === "lights" && <Lights dress={dress} finished={story.finished} onAll={end} />}
    </StoryFrame>
  )
}
