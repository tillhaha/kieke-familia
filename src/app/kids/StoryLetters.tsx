// src/app/kids/StoryLetters.tsx
// Letter lock, a puzzle for all stories: every picture stands for the letter its word starts
// with ("Hase" → H), and together they spell a secret word.
"use client"

import { useState, type MouseEvent, type ReactNode } from "react"
import { LETTERS } from "@/lib/kidsTrace"
import { useHelp } from "./help"
import { clipLength, fanfare, say } from "./sound"
import { CluePicture, Cookie, Thing } from "./StoryCastle"
import { Princess, type Dress } from "./StoryFigures"
import { FROST_SECRETS } from "./StoryFrost"
import { GLOW, Rounds, right, shuffled, useMisses } from "./StoryParts"
import { Fish } from "./StoryWorlds"
import { Glyph } from "./Trace"
import { WORDS, wordClip } from "./Words"
import styles from "./kids.module.css"
import { INK, at, useRun } from "./ui"

/** What the secret words mean. None may contain a letter whose own picture (Words.tsx) shows the same thing. */
export const SECRETS: Record<string, ReactNode> = {
  HUT: <CluePicture about="hat" yes size={220} />,
  EIS: (
    <svg viewBox="0 0 100 130" width={170} aria-hidden="true"><path d="M24 58h52L50 126z" fill="#d99a5b" /><path d="M34 62l26 40M66 62L40 102" stroke="#b9753f" strokeWidth="4" /><circle cx="34" cy="44" r="21" fill="#f583ad" /><circle cx="66" cy="44" r="21" fill="#fbe3bd" /><circle cx="50" cy="24" r="22" fill="#a7dcc0" /></svg>
  ),
  BUCH: (
    <svg viewBox="0 0 120 100" width={220} aria-hidden="true"><path d="M60 22Q34 8 6 14v70q28-6 54 8 26-14 54-8V14Q86 8 60 22z" fill="#e0356f" /><path d="M60 24Q36 12 14 18v58q24-4 46 8 22-12 46-8V18Q84 12 60 24z" fill="#fff" /><path d="M60 24v60M24 34q14-2 26 4M24 50q14-2 26 4M96 34q-14-2-26 4M96 50q-14-2-26 4" fill="none" stroke="#b9abd2" strokeWidth="5" strokeLinecap="round" /></svg>
  ),
  KEKS: <Cookie size={210} />,
  BLUME: <Thing index={4} size={210} />,
  KRONE: <Thing index={6} size={210} />,
  TURM: (
    <svg viewBox="0 0 100 130" width={165} aria-hidden="true"><path d="M20 38h60v90H20z" fill="#b9abd2" /><path d="M12 40L50 2l38 38z" fill="#e0356f" /><path d="M40 128v-26a10 10 0 0 1 20 0v26z" fill="#8a5227" /><path d="M42 74V62a8 8 0 0 1 16 0v12z" fill="#ffe08a" /></svg>
  ),
  FISCH: <Fish color="#ff9d3c" dark="#e67a35" size={230} />,
  ...FROST_SECRETS,
}

const isClip = (letter: string) => `is-${letter.toLowerCase()}`
/** What Katja says when a lock appears: how it works and the first picture */
export const lockClips = (word: string) => ["lock-how", isClip(word[0])]
export const LOCK_CLIPS = ["lock-how", "lock-word", "mila-lock"]
export const clipsOfWords = (words: readonly string[]) => [...new Set([...words.join("")])].flatMap((c) => [isClip(c), wordClip(c)]).concat(words.map((w) => `spell-${w.toLowerCase()}`))

/** The letters of the word and some that don't belong to it; V sounds like F, C and Q are rare */
const keysFor = (word: string, more: number) => {
  const own = [...new Set(word)]
  return shuffled([...own, ...shuffled([...LETTERS].filter((c) => !own.includes(c) && !"VCQXY".includes(c))).slice(0, more)])
}

/** Room for the letters of a word, and at most so much for each */
const PLATE = 740
const SLOT = 146
const KEY = 126

/** `tell` says something the speaker button then repeats */
export function LetterLock({ words, dress, tell, onSolved, children }: { words: readonly string[]; dress: Dress; tell: (...clips: string[]) => void; onSolved: () => void; children: ReactNode }) {
  const [round, setRound] = useState(0)
  const word = words[round]
  const [keys, setKeys] = useState(() => keysFor(words[0], words.length > 1 ? 1 : 2))
  const [filled, setFilled] = useState(0)
  const { help, miss, clear } = useMisses()
  const run = useRun()
  const wanted: string | undefined = word[filled]
  const slot = Math.min(SLOT, PLATE / word.length)
  const tile = slot - 18
  useHelp(wanted ? ["mila-lock", isClip(wanted)] : null)

  const press = async (e: MouseEvent<HTMLElement>, letter: string) => {
    if (!wanted) return
    if (letter !== wanted) return miss(e, isClip(wanted))
    right()
    clear()
    setFilled(filled + 1)
    const next = word[filled + 1]
    if (next) return tell(wordClip(letter), isClip(next))
    const wait = run.start()
    const spelled = ["lock-word", `spell-${word.toLowerCase()}`]
    say(wordClip(letter), ...spelled)
    await wait((await clipLength(wordClip(letter))) * 1000)
    fanfare()
    for (const clip of spelled) await wait((await clipLength(clip)) * 1000)
    await wait(1500)
    if (round + 1 === words.length) return onSolved()
    const after = words[round + 1]
    setRound(round + 1)
    setKeys(keysFor(after, 2))
    setFilled(0)
    tell(...lockClips(after))
  }

  return (
    <>
      {children}
      <div style={{ ...at(258, 158, 764, 322), borderRadius: 46, background: "#6b3f1f", boxShadow: "0 0 0 8px #ffc93c" }} />
      {words.length > 1 && <Rounds done={round + (wanted ? 0 : 1)} of={words.length} />}
      {[...word].map((letter, i) => {
        const x = 640 + (i - (word.length - 1) / 2) * slot - tile / 2
        return (
          <div key={`${round}-${i}`}>
            <button type="button" aria-label={WORDS[letter].word} onClick={() => say(isClip(letter))}
              style={{ ...at(x, 240 - tile / 2, tile, tile), borderRadius: 34, background: "#fff", overflow: "hidden", boxShadow: i === filled ? "0 0 0 8px #ffc93c" : "0 6px 0 rgba(43,26,61,.2)" }}>
              <span style={{ ...at(4, 4, 280, 280), display: "grid", placeItems: "center", transform: `scale(${(tile - 8) / 280})`, transformOrigin: "0 0" }}>{WORDS[letter].picture}</span>
            </button>
            <div role="img" aria-label={i < filled ? letter : "Hier fehlt ein Buchstabe"}
              style={{ ...at(x, 326, tile, 136), boxSizing: "border-box", borderRadius: 34, display: "grid", placeItems: "center", background: i < filled ? "#ffc93c" : "#fff6df", border: `6px ${i < filled ? "solid #f0b026" : `dashed ${i === filled ? "#e09a10" : "#cbb9da"}`}` }}>
              {i < filled && <span className={styles.pop}><Glyph text={letter} height={100} color={INK} /></span>}
            </div>
          </div>
        )
      })}
      <div style={at(34, 460)}><Princess dress={dress} width={200} arm="up" /></div>
      {wanted ? keys.map((letter, i) => (
        <button key={letter} type="button" aria-label={`Buchstabe ${letter}`} onClick={(e) => void press(e, letter)}
          style={{ ...at(690 + (i - (keys.length - 1) / 2) * KEY - 56, 620, 112, 124), borderRadius: 34, background: "#fff", display: "grid", placeItems: "center", boxShadow: "0 9px 0 rgba(43,26,61,.3)", ...(help && letter === wanted && GLOW) }}>
          <Glyph text={letter} height={96} color="#54267a" />
        </button>
      )) : (
        <div role="img" aria-label={word} className={styles.pop} style={{ ...at(500, 500, 280, 280), borderRadius: 60, background: "#fff", boxShadow: "0 0 0 8px #ffc93c", display: "grid", placeItems: "center" }}>{SECRETS[word]}</div>
      )}
    </>
  )
}
