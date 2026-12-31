// src/app/kids/StoryCake.tsx
// Story 5 "Wer hat vom Kuchen genascht?": Mila is a detective. Harder than the first four:
// remembering, taking away, first letters and putting clues together.
//
//   table: what is gone? → way? ─ kitchen: how many cookies are left? → crumbs ──┐
//                              └ library: every animal once in each row → lens ┴→
//   secret words on the door (StoryLetters.tsx) → who was it? (rule out everyone a clue doesn't fit) → what now? ─ share: cake for all
//                                                                  └ bake: decorate a new cake
"use client"

import { useEffect, useState, type MouseEvent } from "react"
import type { KidsAnimal } from "@/lib/kidsTypes"
import { ROUNDS, detectiveCase, fits, missingThing, pictureGrid, takeAway, type Clue } from "@/lib/kidsPuzzles"
import { Animal } from "./Animals"
import { useHelp } from "./help"
import { clipLength, fanfare, note, say } from "./sound"
import { CAKE_CARDS, CluePicture, Cookie, Crumbs, DiningRoom, Lens, Library, Lid, LockedDoor, PartyCake, SuspectFigure, THINGS, TOPPINGS, Thing, Worktop } from "./StoryCastle"
import { LetterLock, lockClips } from "./StoryLetters"
import { Princess, type Dress } from "./StoryFigures"
import { Cakes, Choice, Found, GLOW, Rounds, StoryFrame, right, shuffled, useMisses, useStory, type Look, type StoryProps } from "./StoryParts"
import { Ballroom, ChefHat, Hall, Kitchen } from "./StoryScenes"
import styles from "./kids.module.css"
import { INK, at, useRun } from "./ui"

/** One word per round, longer every time */
const SECRETS = [["HUT", "EIS"], ["BUCH", "KEKS"], ["BLUME", "KRONE"]]
const SECRETS_HARD = [["BUCH", "KEKS"], ["BLUME"], ["KRONE"]]

type Place = "table" | "way" | "kitchen" | "library" | "crumbs" | "lens" | "door" | "who" | "found" | "next" | "share" | "bake"
/** `tell` says something the speaker button then repeats */
type PuzzleProps = { dress: Dress; tell: (...clips: string[]) => void; onSolved: () => void }

const HALL = "linear-gradient(#dcc6e8 50%, #9a7bb8 50%)"
const KITCHEN = "linear-gradient(#b9560b 50%, #b9753f 50%)"
const LOOK: Record<Place, Look> = {
  table: ["Was ist weg?", INK, "linear-gradient(#dcc6e8 50%, #fff 50%)"],
  way: ["Wo suchen wir nach Spuren?", INK, HALL],
  kitchen: ["Wie viele sind noch da?", "#fff", KITCHEN],
  library: ["Welches Tier fehlt hier?", "#fff", "linear-gradient(#6b3f1f 50%, #7d2b4a 50%)"],
  crumbs: ["Eine Krümelspur!", "#fff", KITCHEN],
  lens: ["Eine Lupe!", "#fff", "linear-gradient(#6b3f1f 50%, #7d2b4a 50%)"],
  door: ["Wie heißt das Zauberwort?", INK, HALL],
  who: ["Wer war es nicht?", INK, HALL],
  found: ["Das kleine Häschen!", INK, HALL],
  next: ["Was machen wir jetzt?", INK, HALL],
  share: ["Gib allen ein Stück Kuchen!", "#fff", "linear-gradient(#38205a 50%, #c98aa9 50%)"],
  bake: ["Verziere den Kuchen!", "#fff", KITCHEN],
}
/** How Katja helps when it doesn't go on; null = the puzzle does it, because it depends on the task */
const TIPS: Partial<Record<Place, string | null>> = { table: null, way: "mila-pick", kitchen: null, library: "mila-book", door: null, who: null, next: "mila-pick" }

// ── Table: one thing disappears in the dark ──

function Table({ dress, hard, tell, onSolved }: PuzzleProps & { hard: boolean }) {
  const more = hard ? 1 : 0
  const [round, setRound] = useState(0)
  const [{ shown, gone, answers }, setTask] = useState(() => missingThing(more, THINGS.length))
  const [phase, setPhase] = useState<"look" | "dark" | "ask" | "found">("look")
  const { help, miss, clear } = useMisses()
  const run = useRun()
  useHelp(phase === "ask" ? ["mila-table"] : null)

  useEffect(() => {
    const wait = run.start()
    void (async () => {
      if (round === 0) await wait(((hard ? await clipLength("story-hard") : 0) + (await clipLength("cake-start"))) * 1000 + 400)
      const clips = round ? ["cake-more"] : ["cake-look"]
      tell(...clips)
      await wait((await clipLength(clips[0])) * 1000 + 2200 + round * 1000)
      note(160, 0.3)
      setPhase("dark")
      await wait(1700)
      // In the last round the things have moved as well
      if (round === ROUNDS - 1) setTask((t) => ({ ...t, shown: shuffled(t.shown) }))
      setPhase("ask")
      tell("cake-gone")
    })()
    return run.stop
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `tell` is new on every render; only a new round starts this
  }, [round, run])

  const pick = async (e: MouseEvent<HTMLElement>, thing: number) => {
    if (phase !== "ask") return
    if (thing !== gone) return miss(e)
    const wait = run.start()
    setPhase("found")
    right()
    await wait(1500)
    if (round + 1 === ROUNDS) return onSolved()
    setTask(missingThing(round + 1 + more, THINGS.length))
    clear()
    setPhase("look")
    setRound(round + 1)
  }
  const dark = phase === "dark"
  return (
    <>
      <DiningRoom />
      <svg width="180" height="150" viewBox="0 0 180 150" aria-hidden="true" style={at(500, 446)}><path d="M68 0h44l12 118H56z" fill="#cdb8e6" /><ellipse cx="90" cy="124" rx="76" ry="16" fill="#b79cd6" /></svg>
      <div style={at(470, 240)}><PartyCake width={240} bitten /></div>
      <div style={at(40, 300)}><Princess dress={dress} width={200} arm="up" /></div>
      <Rounds done={round + (phase === "found" ? 1 : 0)} />
      {shown.map((thing, i) => {
        const missing = thing === gone && phase === "ask"
        return (
          <div key={thing} role="img" aria-label={missing ? "Hier fehlt etwas" : THINGS[thing].name} className={thing === gone && phase === "found" ? styles.pop : undefined}
            style={{ ...at(700 + (i - (shown.length - 1) / 2) * (shown.length > 5 ? 150 : 168) - 62, 470, 124, 124), visibility: missing && round === ROUNDS - 1 ? "hidden" : undefined }}>
            {!missing && <Thing index={thing} size={124} />}
          </div>
        )
      })}
      {(phase === "ask" || phase === "found") && answers.map((thing, i) => (
        <button key={thing} type="button" aria-label={`${THINGS[thing].name} war weg`} onClick={(e) => void pick(e, thing)}
          style={{ ...at(415 + i * 196, 642, 164, 164), borderRadius: 50, background: "#efe0f5", boxShadow: "0 9px 0 rgba(43,26,61,.22)", display: "grid", placeItems: "center", ...((help || phase === "found") && thing === gone && GLOW) }}>
          <Thing index={thing} size={116} />
        </button>
      ))}
      <div style={{ ...at(0, 0, 1180, 820), background: "#160f2c", opacity: dark ? 0.97 : 0, transition: "opacity .35s", pointerEvents: "none" }}>
        {dark && (
          <svg width="150" height="70" viewBox="0 0 150 70" aria-hidden="true" className={styles.pop} style={at(880, 420)}>
            <ellipse cx="40" cy="35" rx="26" ry="30" fill="#fff" /><ellipse cx="110" cy="35" rx="26" ry="30" fill="#fff" /><circle cx="34" cy="38" r="13" fill="#160f2c" /><circle cx="104" cy="38" r="13" fill="#160f2c" />
          </svg>
        )}
      </div>
    </>
  )
}

// ── Kitchen: some cookies were eaten ──

const sumClips = ({ all, eaten, covered }: ReturnType<typeof takeAway>) =>
  ["cake-cookies", `n${all}`, "cake-eaten", `n${eaten}`, ...(covered ? ["cake-lid"] : []), "cake-left"]

function Cookies({ dress, tell, first, onSolved }: PuzzleProps & { first: ReturnType<typeof takeAway> }) {
  const [round, setRound] = useState(0)
  const [task, setTask] = useState(first)
  /** The lid is down: from now on only the numbers help */
  const [hidden, setHidden] = useState(false)
  const [found, setFound] = useState(false)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const { all, eaten, answers, covered } = task
  const left = all - eaten
  useHelp(found ? null : hidden ? ["cake-lid", "cake-left"] : ["mila-cookies"])

  const pick = async (e: MouseEvent<HTMLElement>, n: number) => {
    if (found) return
    if (n !== left) return miss(e)
    const wait = run.start()
    setFound(true)
    right()
    say(`n${n}`)
    await wait(1700)
    if (round + 1 === ROUNDS) return onSolved()
    const next = takeAway(round + 1)
    setRound(round + 1)
    setTask(next)
    setFound(false)
    clear()
    tell(...sumClips(next))
    if (!next.covered) return
    await wait((await clipLength("cake-cookies")) * 1000 + 1200)
    setHidden(true)
  }
  const lid = hidden && !found && !help
  return (
    <>
      <Kitchen />
      <div style={at(40, 260)}><Princess dress={dress} width={200} /></div>
      <div style={at(945, 300)}><Animal kind="fawn" width={210} /><ChefHat width={112} style={{ position: "absolute", left: 49, top: -32 }} /></div>
      <Worktop><ellipse cx="590" cy="462" rx="330" ry="104" fill="#dfe8f3" /><ellipse cx="590" cy="452" rx="330" ry="102" fill="#fff" /><ellipse cx="590" cy="454" rx="270" ry="76" fill="#eef3fa" /></Worktop>
      <Rounds done={round + (found ? 1 : 0)} />
      <div role="img" aria-label={`${all} minus ${eaten}`} style={{ ...at(380, 172, 420, 116), borderRadius: 58, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontSize: 84, lineHeight: 1, fontWeight: 700, color: "#a34a08" }}>
        <span>{all}</span><span>−</span><span>{eaten}</span><span>=</span><span style={{ color: found ? "#17654b" : "#b9abd2" }}>{found ? left : "?"}</span>
      </div>
      <div style={{ ...at(320, 342, 540), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 12px" }}>
        {Array.from({ length: all }, (_, i) => <Cookie key={i} size={92} eaten={i >= left && !(covered && !hidden)} />)}
      </div>
      <div style={{ ...at(230, 262), transform: `translateY(${lid ? 0 : -420}px)`, opacity: lid ? 1 : 0, transition: "transform .6s ease-in, opacity .3s", pointerEvents: "none" }}><Lid width={720} /></div>
      {answers.map((n, i) => (
        <button key={n} type="button" onClick={(e) => void pick(e, n)}
          style={{ ...at(347 + i * 170, 630, 146, 146), borderRadius: 48, background: "#fff", color: "#a34a08", fontSize: 84, lineHeight: 1, fontWeight: 700, boxShadow: "0 9px 0 rgba(43,26,61,.22)", ...((help || found) && n === left && GLOW) }}>{n}</button>
      ))}
    </>
  )
}

// ── Library: every animal once in each row and column ──

const PAGE = 408
const READERS: { kind: KidsAnimal; name: string }[] = [{ kind: "fox", name: "Fuchs" }, { kind: "kitten", name: "Kätzchen" }, { kind: "chick", name: "Küken" }, { kind: "seal", name: "Robbe" }]

function MagicBook({ dress, tell, onSolved }: PuzzleProps) {
  const [round, setRound] = useState(0)
  const [{ size, cells, gaps }, setGrid] = useState(() => pictureGrid(0))
  const [filled, setFilled] = useState(0)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const gap: number | undefined = gaps[filled]
  const cell = PAGE / size
  const inLine = (i: number) => gap !== undefined && (Math.floor(i / size) === Math.floor(gap / size) || i % size === gap % size)

  const pick = async (e: MouseEvent<HTMLElement>, animal: number) => {
    if (gap === undefined) return
    if (animal !== cells[gap]) return miss(e)
    right()
    setFilled(filled + 1)
    clear()
    if (filled + 1 < gaps.length) return
    const wait = run.start()
    await wait(400)
    fanfare()
    await wait(1500)
    if (round + 1 === ROUNDS) return onSolved()
    const next = pictureGrid(round + 1)
    setRound(round + 1)
    setGrid(next)
    setFilled(0)
    if (next.size > size) tell("cake-four")
  }
  return (
    <>
      <Library />
      <Rounds done={round + (gap === undefined ? 1 : 0)} />
      <div style={{ ...at(356, 168, 468, 454), borderRadius: 34, background: "#fff", boxShadow: "0 0 0 12px #ffc93c, 0 16px 0 12px rgba(43,26,61,.3)" }} />
      {cells.map((animal, i) => {
        const turn = gaps.indexOf(i)
        const open = turn >= filled
        return (
          <div key={`${round}-${i}`} role="img" aria-label={open ? "Hier fehlt ein Tier" : READERS[animal].name}
            style={{ ...at(386 + (i % size) * cell + 4, 191 + Math.floor(i / size) * cell + 4, cell - 8, cell - 8), boxSizing: "border-box", borderRadius: 24, display: "grid", placeItems: "center",
              background: inLine(i) ? "#ffe9a3" : "#f3ecf8", border: i === gap ? "6px dashed #e09a10" : undefined, fontSize: 60, lineHeight: 1, fontWeight: 700, color: i === gap ? "#a34a08" : "#b9abd2" }}>
            {open ? "?" : <span className={turn >= 0 ? styles.pop : undefined}><Animal kind={READERS[animal].kind} width={cell * 0.72} /></span>}
          </div>
        )
      })}
      {gap !== undefined && READERS.slice(0, size).map(({ kind, name }, i) => (
        <button key={kind} type="button" aria-label={`${name} einsetzen`} onClick={(e) => void pick(e, i)}
          style={{ ...at(590 + (i - (size - 1) / 2) * 156 - 68, 666, 136, 136), borderRadius: 44, background: "#fff", display: "grid", placeItems: "center", boxShadow: "0 9px 0 rgba(43,26,61,.25)", ...(help && i === cells[gap] && GLOW) }}>
          <Animal kind={kind} width={106} />
        </button>
      ))}
      <div style={at(50, 470)}><Princess dress={dress} width={210} arm="up" /></div>
    </>
  )
}

// ── Hall: who was it? ──

const clueClip = ({ about, yes }: Clue) => `cake-${yes ? "" : "no"}${about}`
const CLUE_NAMES: Record<Clue["about"], [string, string]> = { ears: ["keine langen Ohren", "lange Ohren"], hat: ["keinen Hut", "einen Hut"], glasses: ["keine Brille", "eine Brille"] }
const SUSPECT_NAMES = { bunny: "Häschen", fox: "Fuchs", kitten: "Kätzchen", seal: "Robbe", chick: "Küken" }

function Who({ dress, tell, story: { suspects, culprit, clues }, onSolved }: PuzzleProps & { story: ReturnType<typeof detectiveCase> }) {
  const [step, setStep] = useState(0)
  const [away, setAway] = useState<number[]>([])
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const solved = step === clues.length
  const clue = clues[Math.min(step, clues.length - 1)]
  useHelp(solved ? null : ["mila-who", clueClip(clue)])

  const tap = async (e: MouseEvent<HTMLElement>, i: number) => {
    if (solved || away.includes(i)) return
    if (fits(suspects[i], clue)) return miss(e, clueClip(clue))
    note(520 - away.length * 24, 0.2)
    const gone = [...away, i]
    setAway(gone)
    if (suspects.some((s, k) => !gone.includes(k) && !fits(s, clue))) return
    const wait = run.start()
    clear()
    setStep(step + 1)
    if (step + 1 < clues.length) {
      right()
      return tell(clueClip(clues[step + 1]))
    }
    await wait(300)
    fanfare()
    await wait(1700)
    onSolved()
  }
  return (
    <>
      <Hall />
      <div role="img" aria-label={`Es hat ${CLUE_NAMES[clue.about][+clue.yes]}`} key={step} className={styles.pop}
        style={{ ...at(505, 96, 170, 146), borderRadius: 60, background: "#fff", display: "grid", placeItems: "center", boxShadow: "0 8px 0 rgba(43,26,61,.18)" }}>
        {solved ? <Lens size={112} /> : <CluePicture {...clue} size={116} />}
      </div>
      {suspects.map((s, i) => {
        const out = away.includes(i)
        const name = [SUSPECT_NAMES[s.kind], s.hat && "mit Hut", s.glasses && "mit Brille"].filter(Boolean).join(" ")
        return (
          <button key={i} type="button" aria-label={out ? `${name}, war es nicht` : name} disabled={out} onClick={(e) => void tap(e, i)} className={styles.glide}
            style={{ ...at(290 + (i % 4) * 212, 272 + Math.floor(i / 4) * 262, 184, 232), borderRadius: 60, background: out ? "transparent" : "#c3a9dd", padding: "24px 12px 0", opacity: out ? 0.22 : 1, transform: out ? "scale(.72)" : undefined,
              ...(((help && !out && !fits(s, clue)) || (solved && i === culprit)) && GLOW) }}>
            <SuspectFigure suspect={s} width={160} />
          </button>
        )
      })}
      <div style={at(50, 440)}><Princess dress={dress} width={210} arm="up" /></div>
      <div style={{ ...at(194, 498), pointerEvents: "none" }}><Lens size={84} /></div>
    </>
  )
}

// ── Endings ──

const ENOUGH = 8

function Decorate({ dress, finished, onAll }: { dress: Dress; finished: boolean; onAll: () => void }) {
  const [on, setOn] = useState<[number, number][]>([])
  const add = (x: number, y: number) => {
    note([523, 587, 659, 784, 880][on.length % 5], 0.4)
    setOn((list) => [...list.slice(-40), [x, y]])
    if (on.length + 1 === ENOUGH && !finished) onAll()
  }
  return (
    <>
      <Kitchen />
      <div style={at(60, 250)}><Princess dress={dress} width={220} arm="up" /></div>
      <div style={at(900, 290)}><Animal kind="bunny" width={230} /><ChefHat width={120} style={{ position: "absolute", left: 55, top: -2 }} /></div>
      <Worktop />
      <div style={{ ...at(360, 220), pointerEvents: "none" }}><PartyCake width={460} /></div>
      {on.map(([x, y], i) => <span key={`${i}-${x}`} className={styles.pop} style={{ ...at(360 + x - 30, 220 + y - 36), pointerEvents: "none" }}>{TOPPINGS[i % TOPPINGS.length]}</span>)}
      <button type="button" aria-label="Kuchen verzieren"
        onClick={(e) => (e.detail ? add(e.nativeEvent.offsetX, e.nativeEvent.offsetY) : add(90 + Math.random() * 280, 120 + Math.random() * 230))}
        style={{ ...at(360, 220, 460, 432), background: "transparent" }} />
    </>
  )
}

export function StoryCake({ dress, hard, onDone, ...frame }: StoryProps) {
  const story = useStory<Place>(TIPS, "table", "cake-start")
  const [cookies] = useState(() => takeAway(0))
  const [mystery] = useState(detectiveCase)
  const [secrets] = useState(() => (hard ? SECRETS_HARD : SECRETS).map((words) => shuffled(words)[0]))
  const { place, go } = story
  const end = () => void story.finish("cake-end", onDone)
  const puzzle = { dress, tell: (...clips: string[]) => go(place, ...clips) }
  const clue = (what: "crumbs" | "lens") => {
    fanfare()
    void story.pass(what, 4200, [`cake-${what}`], "door", "cake-door", ...lockClips(secrets[0]))
  }
  const caught = mystery.suspects[mystery.culprit]

  return (
    <StoryFrame look={LOOK[place]} endTitle="Der Fall ist gelöst!" story={story} {...frame}>
      {place === "table" && <Table {...puzzle} hard={hard} onSolved={() => go("way", "cake-way")} />}
      {(place === "way" || place === "next") && (
        <>
          <Hall />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
        </>
      )}
      {place === "way" && (
        <Choice onPick={(id) => (id === "kitchen" ? go("kitchen", ...sumClips(cookies)) : go("library", "cake-book"))} options={[
          { id: "kitchen", clip: "cake-kitchen", label: "Küche", color: "#a34a08", picture: CAKE_CARDS.kitchen },
          { id: "library", clip: "cake-library", label: "Bibliothek", color: "#54267a", picture: CAKE_CARDS.library },
        ]} />
      )}
      {place === "kitchen" && <Cookies {...puzzle} first={cookies} onSolved={() => clue("crumbs")} />}
      {place === "library" && <MagicBook {...puzzle} onSolved={() => clue("lens")} />}
      {(place === "crumbs" || place === "lens") && (
        <>
          {place === "crumbs" ? <Kitchen /> : <Library />}
          <div style={at(260, 330)}><Princess dress={dress} width={280} arm="up" /></div>
          <Found x={620}>{place === "crumbs" ? <Crumbs size={210} /> : <Lens size={210} />}</Found>
        </>
      )}
      {place === "door" && (
        <LetterLock words={secrets} {...puzzle} onSolved={() => go("who", "story-open", "cake-who", clueClip(mystery.clues[0]))}>
          <LockedDoor />
        </LetterLock>
      )}
      {place === "who" && <Who {...puzzle} story={mystery} onSolved={() => void story.pass("found", 6500, ["cake-found"], "next", "cake-next")} />}
      {place === "found" && (
        <>
          <Hall />
          <div style={at(230, 330)}><Princess dress={dress} width={280} arm="up" /></div>
          <div className={styles.pop} style={at(620, 360)}><SuspectFigure suspect={caught} width={320} /></div>
          <div style={at(900, 640)}><Crumbs size={110} /></div>
        </>
      )}
      {place === "next" && (
        <>
          <div style={at(690, 640)}><SuspectFigure suspect={caught} width={150} /></div>
          <Choice onPick={(id) => go(id, id === "share" ? "story-cake" : "cake-decorate")} options={[
            { id: "share", clip: "cake-share", label: "Feiern", color: "#17654b", picture: CAKE_CARDS.share },
            { id: "bake", clip: "cake-bake", label: "Backen", color: "#8a2450", picture: CAKE_CARDS.bake },
          ]} />
        </>
      )}
      {place === "share" && (
        <>
          <Ballroom />
          <div style={at(495, 230)}><Princess dress={dress} width={190} arm="up" /></div>
          <Cakes onAll={end} guests={[
            { name: "das Häschen", x: 505, y: 520, figure: <SuspectFigure suspect={caught} width={170} /> },
            { name: "den Fuchs", x: 110, y: 470, figure: <Animal kind="fox" width={170} /> },
            { name: "Mimi", x: 305, y: 490, figure: <Animal kind="kitten" width={170} /> },
            { name: "die Robbe", x: 710, y: 490, figure: <Animal kind="seal" width={170} /> },
            { name: "das Küken", x: 900, y: 470, figure: <Animal kind="chick" width={170} /> },
          ]} />
        </>
      )}
      {place === "bake" && <Decorate dress={dress} finished={story.finished} onAll={end} />}
    </StoryFrame>
  )
}
