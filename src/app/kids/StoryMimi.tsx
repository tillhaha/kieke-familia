// src/app/kids/StoryMimi.tsx
// Story 1 "Wo ist Mimi?"
//
//   where? ─ garden: tracks → bow ──┐
//          └ kitchen: berries → milk ┴→ door → stairs → party? ─ dance
//            (bow/milk is how Mimi gets down the stairs)       └ picnic
"use client"

import { useState } from "react"
import type { KidsAnimal } from "@/lib/kidsTypes"
import { Animal } from "./Animals"
import { fanfare } from "./sound"
import { BigDoor } from "./StoryCastle"
import { LetterLock, lockClips } from "./StoryLetters"
import { Princess, type Dress } from "./StoryFigures"
import { Cakes, Choice, Found, StoryFrame, useAll, useStory, type Look, type StoryProps } from "./StoryParts"
import { Berries, Door, Stairs, Tracks, type Item } from "./StoryPuzzles"
import { Ballroom, Blanket, Bow, CARD_PICTURES, Garden, Hall, Lamp, Milk, Tower } from "./StoryScenes"
import styles from "./kids.module.css"
import { INK, at } from "./ui"

type Place = "where" | "garden" | "bow" | "kitchen" | "milk" | "door" | "stairs" | "party" | "dance" | "picnic"

const HALL = "linear-gradient(#dcc6e8 50%, #9a7bb8 50%)"
const GARDEN = "linear-gradient(#9fdcf3 50%, #5dbb83 50%)"
const LOOK: Record<Place, Look> = {
  where: ["Wo suchen wir Mimi?", INK, HALL],
  garden: ["Welche Spur ist von Mimi?", INK, GARDEN],
  bow: ["Mimis Schleife!", INK, GARDEN],
  kitchen: ["Wie viele Erdbeeren?", "#fff", "linear-gradient(#b9560b 50%, #b9753f 50%)"],
  milk: ["Milch für Mimi!", INK, HALL],
  door: ["Welcher Stein kommt jetzt?", "#fff", "#5d5784"],
  stairs: ["Bau eine Treppe für Mimi!", "#fff", "#5d5784"],
  party: ["Wie wollen wir feiern?", INK, HALL],
  dance: ["Tipp auf die Lampen!", "#fff", "linear-gradient(#38205a 50%, #c98aa9 50%)"],
  picnic: ["Gib allen ein Stück Kuchen!", INK, GARDEN],
}
/** How Katja helps when it doesn't go on */
const TIPS: Partial<Record<Place, string | null>> = { where: "mila-pick", kitchen: null, door: "mila-row", party: "mila-pick" }
/** Opens the tower the second time */
const SECRET = ["TURM"]
const LAMPS = ["#ffc93c", "#f583ad", "#6cb8ea", "#8fd19a", "#ff9d5c", "#b98ae0"]
const GUESTS: [KidsAnimal, string, number, number][] = [
  ["fox", "den Fuchs", 110, 470], ["bunny", "das Häschen", 285, 440], ["kitten", "Mimi", 500, 500], ["seal", "die Robbe", 730, 440], ["chick", "das Küken", 905, 470],
]
const DANCERS: [KidsAnimal, number, number][] = [["fox", 130, 460], ["bunny", 300, 500], ["kitten", 700, 510], ["seal", 860, 455]]

function Dance({ dress, bow, onAll }: { dress: Dress; bow: boolean; onAll: () => void }) {
  const { done, tap } = useAll(LAMPS.length, onAll)
  const animationPlayState = done.length ? "running" : "paused"
  return (
    <>
      <Ballroom />
      {LAMPS.map((c, i) => (
        <button key={c} type="button" aria-label={`Lampe ${i + 1}`} aria-pressed={done.includes(i)} onClick={() => tap(i)}
          style={{ ...at(90 + i * 180, 112 + (i % 2) * 50, 100, 170), background: "transparent" }}>
          <Lamp color={c} lit={done.includes(i)} />
        </button>
      ))}
      {DANCERS.map(([kind, x, y], i) => (
        <div key={kind} className={styles.party} style={{ ...at(x, y), animationDelay: `${i * -0.21}s`, animationPlayState }}>
          <Animal kind={kind} wears={kind === "kitten" && bow ? "bow" : undefined} width={kind === "kitten" ? 170 : 190} />
        </div>
      ))}
      <div className={styles.party} style={{ ...at(476, 390), animationPlayState }}><Princess dress={dress} width={220} arm="up" /></div>
    </>
  )
}

export function StoryMimi({ dress, hard, onDone, ...frame }: StoryProps) {
  const story = useStory<Place>(hard ? { ...TIPS, door: null } : TIPS, "where", "story-start")
  const [item, setItem] = useState<Item>("bow")
  const [count, setCount] = useState(3)
  const { place, go } = story
  const bow = item === "bow"

  const enter = (way: "garden" | "kitchen") => {
    if (way === "garden") return go("garden", "story-paws")
    const n = (hard ? 6 : 2) + Math.floor(Math.random() * 4)
    setCount(n)
    go("kitchen", "story-berries", `n${n}`)
  }
  const found = (what: Item) => {
    setItem(what)
    fanfare()
    void story.pass(what, what === "bow" ? 3900 : 3100, [`story-${what}`], "door", ...(hard ? ["story-lock", ...lockClips(SECRET[0])] : ["story-door"]))
  }
  const end = () => void story.finish("story-end", onDone)

  const puzzle = { dress, item, hard }
  return (
    <StoryFrame look={hard && place === "door" ? ["Wie heißt das Zauberwort?", "#fff", "#5d5784"] : LOOK[place]} endTitle="Was für ein schönes Fest!" story={story} {...frame}>
      {(place === "where" || place === "party") && (
        <>
          <Hall />
          <div style={at(478, 440)}><Princess dress={dress} width={226} arm="up" /></div>
        </>
      )}
      {place === "where" && (
        <Choice onPick={enter} options={[
          { id: "garden", clip: "story-garden", label: "Garten", color: "#17654b", picture: CARD_PICTURES.garden },
          { id: "kitchen", clip: "story-kitchen", label: "Küche", color: "#a34a08", picture: CARD_PICTURES.kitchen },
        ]} />
      )}
      {place === "party" && (
        <>
          <div style={at(690, 640)}><Animal kind="kitten" wears={bow ? "bow" : undefined} width={150} /></div>
          <Choice onPick={(id) => go(id, id === "dance" ? "story-lamps" : "story-cake")} options={[
            { id: "dance", clip: "story-dance", label: "Tanzen", color: "#54267a", picture: CARD_PICTURES.dance },
            { id: "picnic", clip: "story-picnic", label: "Picknick", color: "#17654b", picture: CARD_PICTURES.picnic },
          ]} />
        </>
      )}

      {place === "garden" && <Tracks {...puzzle} onSolved={() => found("bow")} />}
      {place === "kitchen" && <Berries {...puzzle} count={count} onSolved={() => found("milk")} />}
      {(place === "bow" || place === "milk") && (
        <>
          {place === "bow" ? <Garden /> : <Hall />}
          <div style={at(260, 330)}><Princess dress={dress} width={280} arm="up" /></div>
          <Found x={620}>{place === "bow" ? <Bow size={210} /> : <Milk size={220} />}</Found>
        </>
      )}
      {place === "door" && hard && (
        <LetterLock words={SECRET} dress={dress} tell={(...clips) => go("door", ...clips)} onSolved={() => go("stairs", "story-open", "story-stairs")}>
          <Tower><BigDoor /></Tower>
        </LetterLock>
      )}
      {place === "door" && !hard && <Door {...puzzle} onSolved={() => go("stairs", "story-stairs")} />}
      {place === "stairs" && <Stairs {...puzzle} onSolved={() => go("party", "story-party")} />}

      {place === "dance" && <Dance dress={dress} bow={bow} onAll={end} />}
      {place === "picnic" && (
        <>
          <Garden><Blanket /></Garden>
          <div style={at(505, 212)}><Princess dress={dress} width={190} arm="up" /></div>
          <Cakes onAll={end} guests={GUESTS.map(([kind, name, x, y]) => (
            { name, x, y, figure: <Animal kind={kind} wears={kind === "kitten" && bow ? "bow" : undefined} width={170} /> }
          ))} />
        </>
      )}
    </StoryFrame>
  )
}
