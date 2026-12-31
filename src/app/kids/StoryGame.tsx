// src/app/kids/StoryGame.tsx
// Princess adventures: the pictures on the wall choose the story, then Mila gets a dress.
// Every level is a story of its own (Story*.tsx); nothing can be lost, every way ends well.
"use client"

import { useEffect, useState, type ComponentType, type ReactNode } from "react"
import { Animal } from "./Animals"
import { useHelp } from "./help"
import { hush, note, preload, say } from "./sound"
import { DRESSES, Mermaid, Princess, Unicorn, type Dress } from "./StoryFigures"
import { StoryCake } from "./StoryCake"
import { PartyCake } from "./StoryCastle"
import { CardBack } from "./StoryFrost"
import { LOCK_CLIPS, clipsOfWords } from "./StoryLetters"
import { StoryCrown } from "./StoryCrown"
import { StoryIce } from "./StoryIce"
import { StoryMermaid } from "./StoryMermaid"
import { StoryMimi } from "./StoryMimi"
import type { StoryProps } from "./StoryParts"
import { DressingRoom } from "./StoryScenes"
import { StoryUnicorn } from "./StoryUnicorn"
import { CrownStar } from "./StoryWorlds"
import { HomeButton, INK, STAR_PATH, SpeakButton, Stage, at, type GameProps } from "./ui"

type Story = { title: string; name: string; color: string; picture: ReactNode; component: ComponentType<StoryProps>; start: string[]; clips: string[] }

const clips = (prefix: string, names: string) => names.split(" ").map((n) => `${prefix}-${n}`)

/** One per level */
const STORIES: Story[] = [
  {
    title: "Wo ist Mimi?", name: "title-mimi", color: "#cdb8e6", picture: <Animal kind="kitten" width={104} />, component: StoryMimi, start: ["story-start"],
    clips: clips("story", "start garden kitchen paws bow berries milk again door open stairs play drink party dance picnic lamps cake end").concat("mila-berries"),
  },
  {
    title: "Die Sternenkrone", name: "title-crown", color: "#2c2a6b", picture: <CrownStar size={120} />, component: StoryCrown, start: ["crown-start"],
    clips: [...clips("crown", "start fox bunny tip way forest lake look hop first lantern shell bridge second door dragon music ask take cry funki turn shadow home fly invite sky end"), "band-your-turn", "super", "story-again", "story-cake", ...clips("mila", "flies bridge crown")],
  },
  {
    title: "Das Regenbogen-Einhorn", name: "title-unicorn", color: "#bfe6f7", picture: <Unicorn width={98} />, component: StoryUnicorn, start: ["uni-start"],
    clips: [...clips("uni", "start meadow clouds twins more paints mix orange green violet rainbow next ride slide stars animals end"), "story-again", "story-next", ...clips("mila", "twins drops mix orange green violet")],
  },
  {
    title: "Das Meermädchen", name: "title-mermaid", color: "#4aa9d8", picture: <Mermaid width={82} pearls />, component: StoryMermaid, start: ["sea-start"],
    clips: [...clips("sea", "start boat dive fish shells chest pearls next music splash play bubbles end"), "story-again", "story-next", ...clips("mila", "fish key")],
  },
  {
    title: "Wer hat vom Kuchen genascht?", name: "title-cake", color: "#f9d3e2", picture: <PartyCake width={112} bitten />, component: StoryCake, start: ["cake-start"],
    clips: [...clips("cake", "start look gone more way kitchen library cookies eaten left lid crumbs book four lens door who ears hat nohat glasses noglasses found next share bake decorate end"), "story-again", "story-open", "story-cake", ...clips("mila", "table cookies book who"), ...LOCK_CLIPS, ...clipsOfWords(["HUT", "EIS", "BUCH", "KEKS", "BLUME", "KRONE"])],
  },
  {
    title: "Der Eispalast", name: "title-ice", color: "#2f7fb5", component: StoryIce, start: ["ice-start", "ice-slide"],
    picture: <><span style={at(3, 3)}><CardBack size={34} /></span><span style={{ position: "absolute", right: 2, top: 33 }}><CardBack size={24} /></span><Animal kind="seal" wears="crown" width={92} style={{ marginTop: 18 }} /></>,
    clips: [...clips("ice", "start slide away way flakes bells half listen longer scales one penguins fish pairs letters gate found sled lights ride sky end"), "story-again", "story-open", "story-next", ...clips("mila", "ice half bells scales pairs"), ...LOCK_CLIPS, ...clipsOfWords(["MOND", "STERN"]), ...[..."HUTEISBKLMRONFD"].flatMap((c) => clipsOfWords([c]).slice(0, 2))],
  },
]
/** Only heard the second time */
const HARD: string[][] = [["story-lock", ...LOCK_CLIPS, ...clipsOfWords(["TURM"])], [], [], ["sea-lock", ...LOCK_CLIPS, ...clipsOfWords(["FISCH"])], [], clipsOfWords(["SCHNEE"])]
/** Pictures on the wall, below the round buttons */
const PITCH = Math.min(196, 1000 / STORIES.length)
const FRAME = PITCH - 20
/** Help sentences of all stories */
const HELP = clips("mila", "dress pick row")
const DRESS_NAMES: Record<Dress, string> = { pink: "Rosa Kleid", blue: "Blaues Kleid", yellow: "Gelbes Kleid" }

export function StoryGame({ startLevel, stars, autoLevel, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  const [dress, setDress] = useState<Dress>("pink")
  const [playing, setPlaying] = useState(false)
  /** The story has its star already, so its puzzles are harder; decided when it starts */
  const [hard, setHard] = useState(false)
  const story = STORIES[level]

  useEffect(() => preload([...STORIES[level].clips, STORIES[level].name, "story-hard", ...HELP, ...(HARD[level] ?? [])]), [level])

  useHelp(playing ? null : ["mila-dress"])

  const begin = (l: number) => {
    setLevel(l)
    setPlaying(true)
    const again = stars.includes(l)
    setHard(again)
    say(...(again ? ["story-hard"] : []), ...STORIES[l].start)
  }

  if (playing) {
    const Current = story.component
    return (
      <Current key={level} dress={dress} hard={hard} onHome={onHome} onDone={() => onDone(level)}
        onAgain={() => {
          setPlaying(false)
          say("story-which")
        }}
        onNext={autoLevel && level + 1 < STORIES.length ? () => begin(level + 1) : undefined} />
    )
  }
  return (
    <Stage background="#f7dcec" backdrop="#a3315f">
      <DressingRoom />
      {STORIES.map(({ title, name, color, picture }, i) => (
        <button key={title} type="button" aria-label={stars.includes(i) ? `${title}, geschafft` : title} aria-pressed={i === level}
          onClick={() => {
            setLevel(i)
            say(name, "mila-dress")
          }}
          style={{ ...at(590 + (i - STORIES.length / 2) * PITCH + 10, 198 - FRAME / 2, FRAME, FRAME), boxSizing: "border-box", padding: 0, borderRadius: 30, border: `10px solid ${i === level ? "#ffc93c" : "#fff"}`, background: color, boxShadow: i === level ? "0 0 0 6px #e09a10" : "0 6px 0 rgba(43,26,61,.2)" }}>
          <span style={{ ...at(0, 0, FRAME - 20, FRAME - 20), borderRadius: 20, overflow: "hidden", display: "grid", placeItems: "center" }}>{picture}</span>
          {stars.includes(i) && (
            <svg width="54" height="54" viewBox="0 0 24 24" aria-hidden="true" style={at(FRAME - 54, -26)}><path d={STAR_PATH} fill="#ffc93c" stroke={INK} strokeWidth="1.200" strokeLinejoin="round" /></svg>
          )}
        </button>
      ))}
      <h2 style={{ ...at(190, 292, 800), textAlign: "center", fontSize: 30, lineHeight: 1.2, color: "#8a2450" }}>{story.title}</h2>
      {DRESSES.map((d, i) => (
        <button key={d} type="button" aria-label={DRESS_NAMES[d]} style={{ ...at(128 + i * 340, 350, 244, 380), background: "transparent" }}
          onClick={() => {
            note(523 + i * 90, 0.3)
            setDress(d)
            begin(level)
          }}>
          <Princess dress={d} width={244} arm={i === 1 ? "up" : "down"} />
        </button>
      ))}
      <h1 style={{ ...at(140, 34, 900), textAlign: "center", fontSize: 44, lineHeight: 1.2, color: "#5c1636" }}>Welches Kleid soll Mila anziehen?</h1>
      <HomeButton onClick={() => { hush(); onHome() }} style={at(32, 20)} />
      <SpeakButton onClick={() => say("story-which", story.name)} style={at(1064, 20)} />
    </Stage>
  )
}
