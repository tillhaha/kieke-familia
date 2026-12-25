// src/app/kids/StoryGame.tsx
// Princess adventure, level 1 "Wo ist Mimi?": Katja tells the story, the child chooses the way
// and solves a small puzzle at every stop. Nothing can be lost, every way ends well.
//
//   dress → where? ─ garden: tracks → bow ──┐
//                  └ kitchen: berries → milk ┴→ door → stairs → party? ─ dance
//                    (bow/milk is how Mimi gets down the stairs)       └ picnic
"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import type { KidsAnimal } from "@/lib/kidsTypes"
import { Animal } from "./Animals"
import { fanfare, hush, note, preload, say } from "./sound"
import { DRESSES, Princess, type Dress } from "./StoryFigures"
import { Berries, Door, Stairs, Tracks, type Item } from "./StoryPuzzles"
import { Ballroom, Blanket, Bow, CARD_PICTURES, Cake, DressingRoom, Garden, Hall, Lamp, Milk, cardShadow } from "./StoryScenes"
import styles from "./kids.module.css"
import { HomeButton, INK, STAR_PATH, SpeakButton, Stage, at, useRun, type GameProps } from "./ui"

type Place = "dress" | "where" | "garden" | "bow" | "kitchen" | "milk" | "door" | "stairs" | "party" | "dance" | "picnic"

const CLIPS = ["dress", "start", "garden", "kitchen", "paws", "bow", "berries", "milk", "again", "door", "open", "stairs", "play", "drink",
  "party", "dance", "picnic", "lamps", "cake", "end"].map((c) => `story-${c}`)

/** Title, its colour and the colour around the stage */
const LOOK: Record<Place, [string, string, string]> = {
  dress: ["Welches Kleid soll Mila anziehen?", "#5c1636", "#a3315f"],
  where: ["Wo suchen wir Mimi?", INK, "linear-gradient(#dcc6e8 50%, #9a7bb8 50%)"],
  garden: ["Welche Spur ist von Mimi?", INK, "linear-gradient(#9fdcf3 50%, #5dbb83 50%)"],
  bow: ["Mimis Schleife!", INK, "linear-gradient(#9fdcf3 50%, #5dbb83 50%)"],
  kitchen: ["Wie viele Erdbeeren?", "#fff", "linear-gradient(#b9560b 50%, #b9753f 50%)"],
  milk: ["Milch für Mimi!", INK, "linear-gradient(#dcc6e8 50%, #9a7bb8 50%)"],
  door: ["Welcher Stein kommt jetzt?", "#fff", "#5d5784"],
  stairs: ["Bau eine Treppe für Mimi!", "#fff", "#5d5784"],
  party: ["Wie wollen wir feiern?", INK, "linear-gradient(#dcc6e8 50%, #9a7bb8 50%)"],
  dance: ["Tipp auf die Lampen!", "#fff", "linear-gradient(#38205a 50%, #c98aa9 50%)"],
  picnic: ["Gib allen ein Stück Kuchen!", INK, "linear-gradient(#9fdcf3 50%, #5dbb83 50%)"],
}
const DRESS_NAMES: Record<Dress, string> = { pink: "Rosa Kleid", blue: "Blaues Kleid", yellow: "Gelbes Kleid" }
const LAMPS = ["#ffc93c", "#f583ad", "#6cb8ea", "#8fd19a", "#ff9d5c", "#b98ae0"]
const GUESTS: [KidsAnimal, number, number][] = [["fox", 110, 470], ["bunny", 285, 440], ["kitten", 500, 500], ["seal", 730, 440], ["chick", 905, 470]]

/** Two big pictures: the first tap says what it is, the second goes there */
function Choice<T extends string>({ options, onPick }: {
  options: { id: T; label: string; color: string; picture: ReactNode }[]
  onPick: (id: T, sure: boolean) => void
}) {
  const [chosen, setChosen] = useState<T | null>(null)
  return options.map(({ id, label, color, picture }, i) => (
    <button key={id} type="button" aria-label={label} aria-pressed={chosen === id}
      onClick={() => {
        onPick(id, chosen === id)
        setChosen(id)
      }}
      style={{
        ...at(70 + i * 640, 150, 400, 430), borderRadius: 44, overflow: "hidden",
        boxShadow: chosen === id ? "0 0 0 12px #ffc93c, 0 0 40px 16px #ffc93c" : cardShadow,
      }}>
      <svg width="400" height="430" viewBox="0 0 400 430" aria-hidden="true" style={at(0, 0)}>{picture}</svg>
      <span style={{ ...at(90, 346, 220, 62), borderRadius: 31, background: color, color: "#fff", fontSize: 32, fontWeight: 700, lineHeight: "60px" }}>{label}</span>
    </button>
  ))
}

export function StoryGame({ onDone, onHome }: GameProps) {
  const [place, setPlace] = useState<Place>("dress")
  const [dress, setDress] = useState<Dress>("pink")
  const [item, setItem] = useState<Item>("bow")
  const [count, setCount] = useState(3)
  /** Lamps that are on / guests that have cake */
  const [happy, setHappy] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const line = useRef(["story-dress"])
  const run = useRun()

  useEffect(() => preload([...CLIPS, "n1", "n2", "n3", "n4", "n5", "n6"]), [])

  const tell = (...clips: string[]) => say(...clips)
  /** Goes on to the next stop; the speaker button repeats `clips` there */
  const go = (next: Place, ...clips: string[]) => {
    line.current = clips
    setPlace(next)
    say(...clips)
  }
  const restart = () => {
    run.stop()
    setHappy([])
    setFinished(false)
    go("dress", "story-dress")
  }

  const enter = (way: "garden" | "kitchen") => {
    if (way === "garden") return go("garden", "story-paws")
    const n = 2 + Math.floor(Math.random() * 4)
    setCount(n)
    go("kitchen", "story-berries", `n${n}`)
  }
  const found = async (what: Item) => {
    const wait = run.start()
    setItem(what)
    fanfare()
    go(what, `story-${what}`)
    await wait(what === "bow" ? 3900 : 3100)
    go("door", "story-door")
  }

  const cheer = async (i: number, all: number) => {
    if (finished || happy.includes(i)) return
    const next = [...happy, i]
    note([523, 587, 659, 698, 784, 880][next.length - 1], 0.4)
    setHappy(next)
    if (next.length < all) return
    const wait = run.start()
    setFinished(true)
    onDone(0)
    await wait(700)
    fanfare()
    line.current = ["story-end"]
    say("story-end")
  }

  const [title, color, backdrop] = LOOK[place]
  const puzzle = { dress, item, tell }
  return (
    <Stage background="#f7dcec" backdrop={backdrop}>
      {place === "dress" && (
        <>
          <DressingRoom />
          {DRESSES.map((d, i) => (
            <button key={d} type="button" aria-label={DRESS_NAMES[d]} style={{ ...at(128 + i * 340, 350, 244, 380), background: "transparent" }}
              onClick={() => {
                note(523 + i * 90, 0.3)
                setDress(d)
                go("where", "story-start")
              }}>
              <Princess dress={d} width={244} arm={i === 1 ? "up" : "down"} />
            </button>
          ))}
        </>
      )}

      {(place === "where" || place === "party") && (
        <>
          <Hall />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
        </>
      )}
      {place === "where" && (
        <Choice onPick={(id, sure) => (sure ? enter(id) : say(`story-${id}`))} options={[
          { id: "garden", label: "Garten", color: "#17654b", picture: CARD_PICTURES.garden },
          { id: "kitchen", label: "Küche", color: "#a34a08", picture: CARD_PICTURES.kitchen },
        ]} />
      )}
      {place === "party" && (
        <>
          <div style={at(690, 640)}><Animal kind="kitten" wears={item === "bow" ? "bow" : undefined} width={150} /></div>
          <Choice onPick={(id, sure) => (sure ? go(id, id === "dance" ? "story-lamps" : "story-cake") : say(`story-${id}`))} options={[
            { id: "dance", label: "Tanzen", color: "#54267a", picture: CARD_PICTURES.dance },
            { id: "picnic", label: "Picknick", color: "#17654b", picture: CARD_PICTURES.picnic },
          ]} />
        </>
      )}

      {place === "garden" && <Tracks {...puzzle} onSolved={() => void found("bow")} />}
      {place === "kitchen" && <Berries {...puzzle} count={count} onSolved={() => void found("milk")} />}
      {(place === "bow" || place === "milk") && (
        <>
          {place === "bow" ? <Garden /> : <Hall />}
          <div style={at(260, 330)}><Princess dress={dress} width={280} arm="up" /></div>
          <div className={styles.pop} style={{ ...at(620, 330, 300, 300), borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center" }}>
            {place === "bow" ? <Bow size={210} /> : <Milk size={220} />}
          </div>
        </>
      )}
      {place === "door" && <Door {...puzzle} onSolved={() => go("stairs", "story-stairs")} />}
      {place === "stairs" && <Stairs {...puzzle} onSolved={() => go("party", "story-party")} />}

      {place === "dance" && (
        <>
          <Ballroom />
          {LAMPS.map((c, i) => (
            <button key={c} type="button" aria-label={`Lampe ${i + 1}`} aria-pressed={happy.includes(i)} onClick={() => void cheer(i, LAMPS.length)}
              style={{ ...at(90 + i * 180, 112 + (i % 2) * 50, 100, 170), background: "transparent" }}>
              <Lamp color={c} lit={happy.includes(i)} />
            </button>
          ))}
          {([["fox", 130, 460], ["bunny", 300, 500], ["kitten", 700, 510], ["seal", 860, 455]] as [KidsAnimal, number, number][]).map(([kind, x, y], i) => (
            <div key={kind} className={styles.party} style={{ ...at(x, y), animationDelay: `${i * -0.21}s`, animationPlayState: happy.length ? "running" : "paused" }}>
              <Animal kind={kind} wears={kind === "kitten" && item === "bow" ? "bow" : undefined} width={kind === "kitten" ? 170 : 190} />
            </div>
          ))}
          <div className={styles.party} style={{ ...at(476, 390), animationPlayState: happy.length ? "running" : "paused" }}>
            <Princess dress={dress} width={220} arm="up" />
          </div>
        </>
      )}

      {place === "picnic" && (
        <>
          <Garden><Blanket /></Garden>
          <div style={at(505, 212)}><Princess dress={dress} width={190} arm="up" /></div>
          {GUESTS.map(([kind, x, y], i) => (
            <button key={kind} type="button" aria-label={`Kuchen für ${["den Fuchs", "das Häschen", "Mimi", "die Robbe", "das Küken"][i]}`} aria-pressed={happy.includes(i)}
              onClick={() => void cheer(i, GUESTS.length)} style={{ ...at(x, y, 170, 270), background: "transparent" }}>
              <Animal kind={kind} wears={kind === "kitten" && item === "bow" ? "bow" : undefined} width={170} />
              <span style={{ ...at(35, 170, 100, 90), borderRadius: 40, boxSizing: "border-box", display: "grid", placeItems: "center", ...(!happy.includes(i) && { border: "5px dashed #c9487c", background: "rgba(255,255,255,.7)" }) }}>
                {happy.includes(i) && <span className={styles.pop}><Cake size={104} /></span>}
              </span>
            </button>
          ))}
        </>
      )}

      <h1 aria-live="polite" style={{ ...at(140, 34, 900), textAlign: "center", fontSize: 44, lineHeight: 1.2, color }}>
        {finished ? "Was für ein schönes Fest!" : title}
      </h1>
      <HomeButton onClick={() => { hush(); onHome() }} style={at(32, 20)} />
      <SpeakButton onClick={() => say(...line.current)} style={at(1064, 20)} />
      {finished && (
        <div className={styles.pop} style={{ ...at(340, 104, 500, 104), borderRadius: 52, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: cardShadow }}>
          <svg width="80" height="80" viewBox="0 0 24 24" role="img" aria-label="Stern"><path d={STAR_PATH} fill="#ffc93c" stroke="#f0b026" strokeWidth=".6" strokeLinejoin="round" /></svg>
          <button type="button" onClick={restart} style={{ width: 340, height: 84, borderRadius: 42, background: "#ffc93c", fontSize: 32, fontWeight: 700 }}>Noch mal spielen</button>
        </div>
      )}
    </Stage>
  )
}
