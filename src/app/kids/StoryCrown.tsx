// src/app/kids/StoryCrown.tsx
// Story 2 "Die Sternenkrone": three stars fell from the crown, a friend comes along and helps
// once in every puzzle (the fox takes wrong answers away, the bunny shows the next step).
//
//   friend? → way? ─ forest: fireflies → lantern ┐
//                  └ lake: stepping stones → shell ┴→ bridge → cave door → Funki? ─ ask ──────────┐
//                                                                                 └ take: comfort ┴→
//   crown → shadows → home? ─ fly
//                           └ feast in the castle
"use client"

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react"
import { Animal } from "./Animals"
import { fanfare, note, say } from "./sound"
import { Dragon, Princess, Unicorn, type Dress } from "./StoryFigures"
import { Cakes, Choice, Found, GLOW, StoryFrame, right, shuffled, useMisses, useStory, type Look, type StoryProps } from "./StoryParts"
import { Ballroom } from "./StoryScenes"
import {
  Cave, CaveMouth, CrownStar, DECK_Y, Firefly, Gorge, Lake, Lantern, NightForest, NightHills, NightSky, PICTURES, SHAPES, SHAPE_NAMES, Shape, Shell, StarGem, starPath,
  type ShapeName,
} from "./StoryWorlds"
import styles from "./kids.module.css"
import { INK, at, useRun } from "./ui"

type Friend = "fox" | "bunny"
type Place = "friend" | "way" | "forest" | "lake" | "first" | "bridge" | "second" | "door" | "funki" | "comfort" | "third" | "crown" | "shadow" | "home" | "fly" | "feast"
type PuzzleProps = { dress: Dress; hard: boolean; friend: Friend; onSolved: () => void }

const NIGHT = "linear-gradient(#1d1b4b 50%, #1f4a4a 50%)"
const CAVE = "linear-gradient(#2b2748 50%, #5d4f6e 50%)"
const LOOK: Record<Place, Look> = {
  friend: ["Wer kommt mit?", "#fff", NIGHT],
  way: ["Welchen Weg nehmen wir?", "#fff", NIGHT],
  forest: ["Schau genau!", "#fff", NIGHT],
  lake: ["Hüpf der Reihe nach!", "#fff", "linear-gradient(#1d1b4b 45%, #2f6fa8 45%)"],
  first: ["Der erste Stern!", "#fff", NIGHT],
  bridge: ["Welches Brett passt?", "#fff", "linear-gradient(#1d1b4b 50%, #5d5784 50%)"],
  second: ["Der zweite Stern!", "#fff", NIGHT],
  door: ["Was fehlt hier?", "#fff", "linear-gradient(#1d1b4b 50%, #1f4a4a 50%)"],
  funki: ["Was machen wir?", "#fff", CAVE],
  comfort: ["Streichle Funki!", "#fff", CAVE],
  third: ["Der dritte Stern!", "#fff", CAVE],
  crown: ["Dreh die Sterne!", "#fff", NIGHT],
  shadow: ["Wer ist Funkis Mama?", "#fff", NIGHT],
  home: ["Wie kommen wir nach Hause?", "#fff", NIGHT],
  fly: ["Tipp an den Himmel!", "#fff", "#2c2a6b"],
  feast: ["Gib allen ein Stück Kuchen!", "#fff", "linear-gradient(#38205a 50%, #c98aa9 50%)"],
}

/** How Katja helps when it doesn't go on */
const TIPS: Partial<Record<Place, string | null>> = {
  friend: "mila-pick", way: "mila-pick", forest: "mila-flies", bridge: "mila-bridge", door: "mila-row", funki: "mila-pick", crown: "mila-crown", home: "mila-pick",
}

/** The friend's help: free once per puzzle, works until the next right answer */
function useFriend(friend: Friend) {
  const [state, setState] = useState<"free" | "now" | "used">("free")
  return {
    free: state === "free",
    /** The bunny shows the right one */
    shows: state === "now" && friend === "bunny",
    /** The fox took half of the wrong ones away */
    gone: <T,>(options: readonly T[], one: T, isRight: (o: T) => boolean) => {
      const wrong = options.filter((o) => !isRight(o))
      return state === "now" && friend === "fox" && wrong.slice(0, Math.ceil(wrong.length / 2)).includes(one)
    },
    ask: () => { setState("now"); note(988, 0.3) },
    done: () => setState((s) => (s === "now" ? "used" : s)),
  }
}

function FriendButton({ friend, help, x = 1016, y = 640 }: { friend: Friend; help: { free: boolean; ask: () => void }; x?: number; y?: number }) {
  return (
    <button type="button" disabled={!help.free} onClick={help.ask} aria-label={friend === "fox" ? "Der Fuchs hilft" : "Das Häschen hilft"}
      style={{ ...at(x, y, 140, 160), background: "transparent" }}>
      <Animal kind={friend} width={140} />
      {help.free && (
        <span className={styles.pop} style={{ ...at(92, -14, 56, 56), borderRadius: 28, background: "#ffc93c", color: INK, fontSize: 38, lineHeight: "54px", fontWeight: 700 }}>?</span>
      )}
    </button>
  )
}

// ── Forest: remember the order of the fireflies ──

const FLIES: [number, number, string, number][] = [
  [300, 190, "#ffd23f", 523], [500, 330, "#f583ad", 587], [660, 160, "#6cb8ea", 659], [830, 330, "#8fd19a", 784], [980, 170, "#ff9d3c", 880],
]
const tune = (length: number) => {
  const list: number[] = []
  while (list.length < length) {
    const f = Math.floor(Math.random() * FLIES.length)
    if (f !== list.at(-1)) list.push(f)
  }
  return list
}

function Fireflies({ dress, hard, friend, onSolved }: PuzzleProps) {
  const shortest = hard ? 4 : 3
  const [round, setRound] = useState(() => ({ order: tune(shortest), wait: 1700 }))
  const [lit, setLit] = useState<number | null>(null)
  /** How many are repeated; null = still watching */
  const [pos, setPos] = useState<number | null>(null)
  const { help, miss, clear } = useMisses(false) // the order is shown again first
  const mate = useFriend(friend)
  const run = useRun()

  useEffect(() => {
    const wait = run.start()
    void (async () => {
      await wait(round.wait)
      for (const f of round.order) {
        setLit(f)
        note(FLIES[f][3], 0.4)
        await wait(620)
        setLit(null)
        await wait(180)
      }
      setPos(0)
      say("band-your-turn")
    })()
    return run.stop
  }, [round, run])

  const tap = async (e: MouseEvent<HTMLElement>, f: number) => {
    if (pos === null || pos >= round.order.length) return
    if (f !== round.order[pos]) {
      miss(e)
      setPos(null)
      return setRound({ ...round, wait: 1500 })
    }
    const wait = run.start()
    setLit(f)
    note(FLIES[f][3], 0.4)
    setPos(pos + 1)
    mate.done()
    await wait(300)
    setLit(null)
    if (pos + 1 < round.order.length) return
    await wait(300)
    if (round.order.length > shortest) return onSolved()
    say("super")
    clear()
    setPos(null)
    setRound({ order: tune(shortest + 1), wait: 1700 })
  }

  const next = pos === null ? null : round.order[pos]
  const all = FLIES.map((_, i) => i)
  return (
    <>
      <NightForest />
      {FLIES.map(([x, y, color], i) => (
        <button key={color} type="button" aria-label={`Glühwürmchen ${i + 1}`} disabled={pos === null} onClick={(e) => void tap(e, i)}
          style={{ ...at(x - 65, y - 20, 130, 130), borderRadius: 65, background: "transparent", ...((help || mate.shows) && next === i && GLOW),
            opacity: next !== null && mate.gone(all, i, (o) => o === next) ? 0.2 : 1 }}>
          <Firefly color={color} lit={lit === i || (pos !== null && lit === null)} />
        </button>
      ))}
      <div style={at(40, 450)}><Princess dress={dress} width={210} arm="up" /></div>
      <FriendButton friend={friend} help={mate} />
    </>
  )
}

// ── Lake: hop over the numbered stones in order ──

const STONES = [[250, 560], [350, 420], [480, 600], [590, 430], [710, 600], [820, 420], [940, 570]]

function Stones({ dress, hard, friend, onSolved }: PuzzleProps) {
  const [{ first, numbers }] = useState(() => {
    const from = hard ? 15 + Math.floor(Math.random() * 20) : 4 + Math.floor(Math.random() * 10)
    return { first: from, numbers: shuffled(STONES.map((_, i) => from + i)) }
  })
  /** How many stones Mila has hopped on */
  const [hops, setHops] = useState(0)
  const { help, miss, clear } = useMisses()
  const mate = useFriend(friend)
  const run = useRun()
  const next = first + hops
  const hop = async (e: MouseEvent<HTMLElement>, n: number) => {
    if (n < next || hops === STONES.length) return
    if (n !== next) return miss(e)
    note(440 + hops * 60, 0.2)
    say(`n${n}`)
    setHops(hops + 1)
    clear()
    mate.done()
    if (hops + 1 < STONES.length) return
    const wait = run.start()
    await wait(1200)
    onSolved()
  }
  const [x, y] = hops ? STONES[numbers.indexOf(next - 1)] : [90, 560]
  return (
    <>
      <Lake />
      {STONES.map(([sx, sy], i) => {
        const n = numbers[i]
        return (
          <button key={n} type="button" aria-label={`Stein ${n}`} onClick={(e) => void hop(e, n)}
            style={{ ...at(sx - 62, sy - 46, 124, 92), borderRadius: "50%", color: INK, fontSize: 46, fontWeight: 700, lineHeight: 1,
              background: n < next ? "#ffe08a" : "#d6d2e6", boxShadow: "0 12px 0 #8a84a8", ...((help || mate.shows) && n === next && GLOW),
              opacity: mate.gone(numbers.filter((o) => o >= next), n, (o) => o === next) ? 0.25 : 1 }}>{n}</button>
        )
      })}
      <div className={styles.hop} style={{ ...at(0, 0), transform: `translate(${x - 52}px, ${y - 176}px)`, pointerEvents: "none" }}><Princess dress={dress} width={104} arm="up" /></div>
      <FriendButton friend={friend} help={mate} />
    </>
  )
}

// ── Bridge: which plank fits the gap? ──

/** Together always 600, the width of the gorge without its posts */
const EASY_LENGTHS = [90, 130, 170, 210]
const HARD_LENGTHS = [120, 140, 160, 180]
const POST = 64
const Plank = ({ length, dark }: { length: number; dark?: boolean }) => (
  <svg width={length} height={40} aria-hidden="true" style={{ display: "block" }}>
    <rect width={length} height="40" rx="6" fill={dark ? "#8a5227" : "#d99a5b"} />
    <path d={`M12 13h${length * 0.5}M${length * 0.35} 27h${length * 0.5}`} stroke={dark ? "#6e3f1c" : "#b9753f"} strokeWidth="4" strokeLinecap="round" />
  </svg>
)

function Bridge({ dress, hard, friend, onSolved }: PuzzleProps) {
  const lengths = hard ? HARD_LENGTHS : EASY_LENGTHS
  const [gaps] = useState(() => shuffled(lengths))
  const [pile] = useState(() => shuffled(lengths))
  const [laid, setLaid] = useState(0)
  const [across, setAcross] = useState(false)
  const { help, miss, clear } = useMisses()
  const mate = useFriend(friend)
  const run = useRun()
  const gapX = (i: number) => 130 + POST * (i + 1) + gaps.slice(0, i).reduce((a, b) => a + b, 0)
  const lay = async (e: MouseEvent<HTMLElement>, length: number) => {
    if (gaps.indexOf(length) < laid) return
    if (length !== gaps[laid]) return miss(e)
    right()
    setLaid(laid + 1)
    clear()
    mate.done()
    if (laid + 1 < gaps.length) return
    const wait = run.start()
    await wait(700)
    setAcross(true)
    await wait(1900)
    onSolved()
  }
  const left = pile.filter((l) => gaps.indexOf(l) >= laid)
  return (
    <>
      <Gorge />
      {gaps.map((_, i) => <div key={i} style={at(gapX(i) - POST, DECK_Y)}><Plank length={POST} dark /></div>)}
      <div style={at(1050 - POST, DECK_Y)}><Plank length={POST} dark /></div>
      {laid < gaps.length && (
        <div style={{ ...at(gapX(laid), DECK_Y - 4, gaps[laid], 48), boxSizing: "border-box", borderRadius: 8, border: "5px dashed #ffc93c" }} />
      )}
      {pile.map((length, i) => {
        const g = gaps.indexOf(length), done = g < laid
        return (
          <button key={length} type="button" aria-label={`Brett ${lengths.indexOf(length) + 1}`} aria-pressed={done} onClick={(e) => void lay(e, length)} className={styles.glide}
            style={{ ...at(done ? gapX(g) : i % 2 ? 620 : 340, done ? DECK_Y - 12 : 570 + Math.floor(i / 2) * 96, length, 64), padding: "12px 0", borderRadius: 14, background: "transparent",
              ...((help || mate.shows) && length === gaps[laid] && GLOW), opacity: mate.gone(left, length, (o) => o === gaps[laid]) ? 0.2 : 1 }}>
            <Plank length={length} />
          </button>
        )
      })}
      <div style={{ ...at(0, 0), transform: `translate(${across ? 1046 : 4}px, ${DECK_Y - 172}px)`, transition: "transform 1.6s ease-in-out", pointerEvents: "none" }}><Princess dress={dress} width={118} arm="up" /></div>
      <div className={across ? styles.pop : undefined} style={{ ...at(1080, 130), opacity: across ? 1 : 0.35 }}><CrownStar size={90} /></div>
      <FriendButton friend={friend} help={mate} />
    </>
  )
}

// ── Cave door: a longer pattern with two gaps ──

const EASY_DOOR = { patterns: ["ABC", "ABB", "AAB"], gaps: [5, 7] }
const HARD_DOOR = { patterns: ["ABCD", "AABC", "ABAC", "ABBC"], gaps: [4, 6, 7] }

function CaveDoor({ dress, hard, friend, onSolved }: PuzzleProps) {
  const { patterns, gaps } = hard ? HARD_DOOR : EASY_DOOR
  const [{ row, choices }] = useState(() => {
    const kinds = shuffled(SHAPE_NAMES).slice(0, 4)
    const pattern = shuffled(patterns)[0]
    return { row: Array.from({ length: 9 }, (_, i) => kinds["ABCD".indexOf(pattern[i % pattern.length])]), choices: shuffled(kinds) }
  })
  const [filled, setFilled] = useState(0)
  const { help, miss, clear } = useMisses()
  const mate = useFriend(friend)
  const run = useRun()
  const wanted: ShapeName | undefined = row[gaps[filled]]
  const pick = async (e: MouseEvent<HTMLElement>, kind: ShapeName) => {
    if (!wanted) return
    if (kind !== wanted) return miss(e)
    right()
    setFilled(filled + 1)
    clear()
    mate.done()
    if (filled + 1 < gaps.length) return
    const wait = run.start()
    await wait(1500)
    onSolved()
  }
  return (
    <>
      <CaveMouth open={!wanted} />
      {row.map((kind, i) => {
        const gap = gaps.indexOf(i)
        return (
          <div key={i} style={{ ...at(158 + i * 96, 172, 96, 96), display: "grid", placeItems: "center" }}>
            {gap < filled ? <Shape kind={kind} size={80} /> : (
              <span style={{ width: 82, height: 82, boxSizing: "border-box", borderRadius: 26, border: `5px dashed ${gap === filled ? "#ffc93c" : "#8a84a8"}`, color: "#fff", fontSize: 46, lineHeight: "70px", fontWeight: 700, textAlign: "center" }}>?</span>
            )}
          </div>
        )
      })}
      {wanted && choices.map((kind, i) => (
        <button key={kind} type="button" aria-label={SHAPES[kind].name} onClick={(e) => void pick(e, kind)}
          style={{ ...at(300 + i * 150, 330, 130, 130), borderRadius: 42, background: "#fff", display: "grid", placeItems: "center", ...((help || mate.shows) && kind === wanted && GLOW),
            opacity: mate.gone(choices, kind, (o) => o === wanted) ? 0.2 : 1 }}>
          <Shape kind={kind} size={96} />
        </button>
      ))}
      <div style={at(50, 450)}><Princess dress={dress} width={210} arm="up" /></div>
      <FriendButton friend={friend} help={mate} />
    </>
  )
}

// ── Funki cries: stroke him ──

const STROKES = 6

function Comfort({ onSolved }: { onSolved: () => void }) {
  const [strokes, setStrokes] = useState(0)
  const way = useRef(0)
  const run = useRun()
  const stroke = async () => {
    if (strokes >= STROKES) return
    note(392 + strokes * 60, 0.3)
    setStrokes(strokes + 1)
    if (strokes + 1 < STROKES) return
    const wait = run.start()
    await wait(900)
    onSolved()
  }
  const move = (e: PointerEvent) => {
    if (!e.buttons) return
    way.current += Math.abs(e.movementX) + Math.abs(e.movementY)
    if (way.current < 180) return
    way.current = 0
    void stroke()
  }
  const sad = strokes < STROKES
  return (
    <>
      <button type="button" aria-label="Funki streicheln" onClick={() => void stroke()} onPointerMove={move}
        style={{ ...at(410, 250, 360, 396), background: "transparent", touchAction: "none" }}>
        <Dragon width={360} />
        {sad && [[104, 200], [230, 204]].map(([x, y], i) => (
          <svg key={x} width="34" height="60" viewBox="0 0 34 60" aria-hidden="true" className={styles.tear} style={{ ...at(x, y), animationDelay: `${i * -0.6}s` }}><path d="M17 0q18 26 14 40a14 14 0 0 1-28 0Q-1 26 17 0z" fill="#8fd6f7" /></svg>
        ))}
      </button>
      {Array.from({ length: STROKES }, (_, i) => (
        <span key={i} className={i < strokes ? styles.pop : undefined} style={{ ...at(367 + i * 76, 140), opacity: i < strokes ? 1 : 0.25 }}><Shape kind="heart" size={62} fill="#ff8fb3" /></span>
      ))}
    </>
  )
}

// ── Crown: turn each star until it fits its hole ──

const HOLES = [[380, 360], [590, 322], [800, 360]]
const TURN = 45

function CrownPuzzle({ dress, friend, onSolved }: PuzzleProps) {
  const [stars, setStars] = useState(() => shuffled([0, 1, 2]).map((hole) => {
    const goal = Math.floor(Math.random() * 8)
    return { hole, goal, turn: goal + 3 + Math.floor(Math.random() * 4), set: false }
  }))
  const help = useFriend(friend)
  const run = useRun()
  const change = async (i: number, turn: number) => {
    const star = stars[i]
    if (star.set) return
    // Turned over a full round it points the same way
    const set = (turn - star.goal) % 8 === 0
    const next = stars.map((s, k) => (k === i ? { ...s, turn, set } : s))
    setStars(next)
    if (!set) return note(494, 0.12)
    right()
    if (!next.every((s) => s.set)) return
    const wait = run.start()
    await wait(700)
    fanfare()
    await wait(1700)
    onSolved()
  }
  const mate = {
    free: help.free,
    ask: () => {
      help.ask()
      const i = stars.findIndex((s) => !s.set)
      if (i >= 0) void change(i, stars[i].goal + 8)
    },
  }
  const done = stars.every((s) => s.set)
  return (
    <>
      <NightHills />
      <svg width="800" height="400" viewBox="0 0 800 400" aria-hidden="true" style={{ ...at(190, 110), overflow: "visible" }}>
        {done && <ellipse cx="400" cy="210" rx="430" ry="210" fill="#ffe08a" opacity=".25" />}
        <path d="M90 350L50 90l150 90L290 60l110 70L510 60l90 120 150-90-40 260q-310 60-620 0z" fill="#ffc93c" />
        <path d="M90 350q310 60 620 0l8-50q-318 58-636 0z" fill="#f2a516" />
        {[[50, 84], [290, 54], [510, 54], [750, 84]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="17" fill="#ffe08a" />)}
        {stars.map(({ hole, goal }) => (
          <g key={hole} transform={`translate(${HOLES[hole][0] - 190} ${HOLES[hole][1] - 110}) rotate(${goal * TURN}) scale(1.500)`}>
            <path d={starPath(4 + hole)} fill="#7a4d08" stroke="#7a4d08" strokeWidth="7" strokeLinejoin="round" /><StarGem />
          </g>
        ))}
      </svg>
      {stars.map(({ hole, turn, set }, i) => (
        <button key={hole} type="button" aria-label={`Stern mit ${4 + hole} Zacken drehen`} aria-pressed={set} onClick={() => void change(i, turn + 1)} className={styles.glide}
          style={{ ...at((set ? HOLES[hole][0] : 380 + i * 210) - 81, (set ? HOLES[hole][1] : 640) - 81, 162, 162), borderRadius: 81, background: "transparent", pointerEvents: set ? "none" : "auto" }}>
          <span className={styles.hop} style={{ display: "block", transform: `rotate(${turn * TURN}deg)` }}><CrownStar size={162} points={4 + hole} gem glow={!set} /></span>
        </button>
      ))}
      <div style={at(40, 470)}><Princess dress={dress} width={200} arm="up" /></div>
      <FriendButton friend={friend} help={mate} />
    </>
  )
}

// ── Whose shadow is it? ──

const EASY_SHADOWS = ["mama", "owl", "butterfly"] as const
const HARD_SHADOWS = [...EASY_SHADOWS, "funki", "unicorn"] as const
type Shadow = (typeof HARD_SHADOWS)[number]
const SHADOW_NAMES: Record<Shadow, string> = { mama: "Schatten mit Hörnern und Flügeln", owl: "Schatten einer Eule", butterfly: "Schatten eines Schmetterlings", funki: "Schatten mit kleinen Flügeln", unicorn: "Schatten mit einem Horn" }
const black = { filter: "brightness(0)", opacity: 0.85 }
const DARK = "#24242c"

function Shadows({ dress, hard, friend, onSolved }: PuzzleProps) {
  const [order] = useState(() => shuffled<Shadow>(hard ? HARD_SHADOWS : EASY_SHADOWS))
  const [found, setFound] = useState(false)
  const { help, miss } = useMisses()
  const mate = useFriend(friend)
  const run = useRun()
  const pick = async (e: MouseEvent<HTMLElement>, kind: Shadow) => {
    if (found) return
    if (kind !== "mama") return miss(e)
    const wait = run.start()
    setFound(true)
    fanfare()
    await wait(2200)
    onSolved()
  }
  return (
    <>
      <NightHills />
      {order.map((kind, i) => (
        <button key={kind} type="button" aria-label={SHADOW_NAMES[kind]} onClick={(e) => void pick(e, kind)}
          style={{ ...at(130 + i * 320, 150, 280, 280), ...(hard && { left: 34 + i * 208, transform: "scale(.72)" }), borderRadius: 140, background: "#dfe3ff", display: "grid", placeItems: "center", ...((found || help || mate.shows) && kind === "mama" && GLOW),
            opacity: mate.gone(order, kind, (o) => o === "mama") ? 0.2 : 1 }}>
          {kind === "mama" && <Dragon width={130} mama style={found ? undefined : black} />}
          {kind === "funki" && <Dragon width={180} style={black} />}
          {kind === "unicorn" && <span style={black}><Unicorn width={180} /></span>}
          {kind === "owl" && (
            <svg viewBox="-120 -80 240 170" width="230" aria-hidden="true" fill={DARK}><path d="M-36-60l16 14q20-10 40 0l16-14q8 26 2 44 50-34 80-20-10 60-80 66-10 40-38 40t-38-40q-70-6-80-66 30-14 80 20-6-18 2-44z" /></svg>
          )}
          {kind === "butterfly" && (
            <svg viewBox="-70 -64 140 128" width="210" aria-hidden="true" fill={DARK}><path d="M-4-10C-20-62-66-50-60-14-56 6-26 8-8 2-46 6-48 44-26 48-8 50-2 26 0 10 2 26 8 50 26 48 48 44 46 6 8 2 26 8 56 6 60-14 66-50 20-62 4-10L16-40l-4-2L0-16l-12-26-4 2z" /></svg>
          )}
        </button>
      ))}
      <div style={at(40, 470)}><Princess dress={dress} width={200} arm="up" /></div>
      <div style={at(480, 540)}><Dragon width={220} /></div>
      <FriendButton friend={friend} help={mate} />
    </>
  )
}

// ── Endings ──

const SKY_STARS = 8

function Fly({ dress, finished, onAll }: { dress: Dress; finished: boolean; onAll: () => void }) {
  const [stars, setStars] = useState<[number, number][]>([])
  const add = (x: number, y: number) => {
    note([523, 587, 659, 784, 880][stars.length % 5], 0.5)
    setStars((s) => [...s.slice(-40), [x, y]])
    if (stars.length + 1 === SKY_STARS && !finished) onAll()
  }
  return (
    <>
      <NightSky dark />
      <button type="button" aria-label="Stern an den Himmel setzen" onClick={(e) => (e.detail ? add(e.nativeEvent.offsetX, e.nativeEvent.offsetY) : add(100 + Math.random() * 980, 130 + Math.random() * 200))}
        style={{ ...at(0, 100, 1180, 720), background: "transparent" }} />
      {stars.map(([x, y], i) => <span key={`${i}-${x}`} className={styles.pop} style={{ ...at(x - 32, y + 68), pointerEvents: "none" }}><Shape kind="star" size={64} /></span>)}
      <div className={styles.party} style={{ ...at(420, 330, 340, 460), pointerEvents: "none" }}>
        <div style={at(60, 0)}><Princess dress={dress} width={120} arm="up" /></div>
        <div style={at(175, 40)}><Dragon width={110} /></div>
        <div style={at(20, 100)}><Dragon width={300} mama /></div>
      </div>
    </>
  )
}

export function StoryCrown({ dress, hard, onDone, ...frame }: StoryProps) {
  const story = useStory<Place>(TIPS, "friend", "crown-start")
  const [friend, setFriend] = useState<Friend>("fox")
  const [lantern, setLantern] = useState(true)
  const { place, go } = story
  const end = () => void story.finish("crown-end", onDone)
  const puzzle = { dress, hard, friend }
  const item = (size: number) => (lantern ? <Lantern size={size * 0.8} /> : <Shell size={size} />)
  const star = (n: "first" | "second" | "third", ms: number, clips: string[], next: Place, ...nextClips: string[]) => {
    fanfare()
    void story.pass(n, ms, clips, next, ...nextClips)
  }
  const foundFirst = () => star("first", 3900, ["crown-first", lantern ? "crown-lantern" : "crown-shell"], "bridge", "crown-bridge")
  const makeUp = () => star("third", 6300, ["crown-funki"], "crown", "crown-turn")

  return (
    <StoryFrame look={LOOK[place]} endTitle="Gute Nacht, Mila! Gute Nacht, Funki!" story={story} {...frame}>
      {place === "friend" && (
        <>
          <NightHills dark />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
          <Choice onPick={(id) => { setFriend(id); go("way", "crown-tip", "crown-way") }} options={[
            { id: "fox", clip: "crown-fox", label: "Fuchs", color: "#a34a08", picture: PICTURES.friend, art: <Animal kind="fox" width={260} style={{ position: "absolute", left: 70, top: 60 }} /> },
            { id: "bunny", clip: "crown-bunny", label: "Häschen", color: "#8a2450", picture: PICTURES.friend, art: <Animal kind="bunny" width={260} style={{ position: "absolute", left: 70, top: 60 }} /> },
          ]} />
        </>
      )}
      {place === "way" && (
        <>
          <NightHills dark />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
          <div style={at(690, 640)}><Animal kind={friend} width={150} /></div>
          <Choice onPick={(id) => { setLantern(id === "forest"); go(id, id === "forest" ? "crown-look" : "crown-hop") }} options={[
            { id: "forest", clip: "crown-forest", label: "Zauberwald", color: "#17654b", picture: PICTURES.forest },
            { id: "lake", clip: "crown-lake", label: "Glitzersee", color: "#1c5f86", picture: PICTURES.lake },
          ]} />
        </>
      )}
      {place === "forest" && <Fireflies {...puzzle} onSolved={foundFirst} />}
      {place === "lake" && <Stones {...puzzle} onSolved={foundFirst} />}
      {(place === "first" || place === "second") && (
        <>
          <NightHills />
          <div style={at(200, 330)}><Princess dress={dress} width={280} arm="up" /></div>
          <Found x={500}><CrownStar size={230} points={place === "first" ? 4 : 5} /></Found>
          {place === "first" && <Found x={830}>{item(200)}</Found>}
        </>
      )}
      {place === "bridge" && <Bridge {...puzzle} onSolved={() => star("second", 2400, ["crown-second"], "door", "crown-door")} />}
      {place === "door" && <CaveDoor {...puzzle} onSolved={() => go("funki", ...(lantern ? [] : ["crown-music"]), "crown-dragon")} />}
      {place === "funki" && (
        <>
          <Cave />
          <div style={at(470, 330)}><Dragon width={240} /></div>
          <div style={at(530, 500)}><CrownStar size={120} points={6} /></div>
          <div style={at(210, 594)}><Princess dress={dress} width={146} arm="up" /></div>
          <div style={at(380, 690)}>{item(100)}</div>
          <div style={at(820, 640)}><Animal kind={friend} width={150} /></div>
          <Choice onPick={(id) => (id === "ask" ? makeUp() : go("comfort", "crown-cry"))} options={[
            { id: "ask", clip: "crown-ask", label: "Lieb fragen", color: "#8a2450", picture: PICTURES.ask },
            { id: "take", clip: "crown-take", label: "Leise nehmen", color: "#1c5f86", picture: PICTURES.take },
          ]} />
        </>
      )}
      {place === "comfort" && (
        <>
          <Cave />
          <div style={at(130, 440)}><Princess dress={dress} width={210} arm="up" /></div>
          <div style={at(880, 600)}><Animal kind={friend} width={180} /></div>
          <Comfort onSolved={makeUp} />
        </>
      )}
      {place === "third" && (
        <>
          <Cave />
          <div style={at(180, 370)}><Princess dress={dress} width={250} arm="up" /></div>
          <Found x={460}><CrownStar size={230} points={6} /></Found>
          <div style={at(800, 420)}><Dragon width={270} /></div>
        </>
      )}
      {place === "crown" && <CrownPuzzle {...puzzle} onSolved={() => go("shadow", "crown-shadow")} />}
      {place === "shadow" && <Shadows {...puzzle} onSolved={() => go("home", "crown-home")} />}
      {place === "home" && (
        <>
          <NightHills />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
          <div style={at(700, 620)}><Dragon width={160} /></div>
          <Choice onPick={(id) => go(id, id === "fly" ? "crown-sky" : "story-cake")} options={[
            { id: "fly", clip: "crown-fly", label: "Fliegen", color: "#3b1859", picture: PICTURES.fly, art: <Dragon width={150} mama style={{ position: "absolute", left: 125, top: 110 }} /> },
            { id: "feast", clip: "crown-invite", label: "Einladen", color: "#8a2450", picture: PICTURES.castle, art: <Dragon width={190} style={{ position: "absolute", left: 105, top: 120 }} /> },
          ]} />
        </>
      )}
      {place === "fly" && <Fly dress={dress} finished={story.finished} onAll={end} />}
      {place === "feast" && (
        <>
          <Ballroom />
          <div style={at(495, 230)}><Princess dress={dress} width={190} arm="up" /></div>
          <Cakes onAll={end} guests={[
            { name: "Funkis Mama", x: 150, y: 470, figure: <Dragon width={170} mama /> },
            { name: "Funki", x: 380, y: 500, figure: <Dragon width={170} /> },
            { name: "Mimi", x: 620, y: 500, figure: <Animal kind="kitten" width={170} /> },
            { name: friend === "fox" ? "den Fuchs" : "das Häschen", x: 850, y: 470, figure: <Animal kind={friend} width={170} /> },
          ]} />
        </>
      )}
    </StoryFrame>
  )
}
