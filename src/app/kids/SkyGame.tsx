// src/app/kids/SkyGame.tsx
// "Buchstaben": letters are written into the night sky as a trail of stars, then a
// picture shows a word that starts with it. Level 1 = the child's name, level 2 = pick from A to Z.
"use client"

import { useEffect, useState } from "react"
import { LETTERS, nameLetters } from "@/lib/kidsTrace"
import { KIDS_LETTERS_KEY } from "@/lib/kidsTypes"
import { starClip, useHelp } from "./help"
import { fanfare, preload, say } from "./sound"
import { Princess } from "./StoryFigures"
import { Glyph, Star, Strip, Trace } from "./Trace"
import { WORDS, wordClip } from "./Words"
import styles from "./kids.module.css"
import { HomeButton, INK, Levels, Scene, SpeakButton, STAR_PATH, Stage, at, useRun, type GameProps } from "./ui"

const DOTS = [[60, 220], [170, 130], [300, 22], [420, 150], [760, 20], [900, 130], [1010, 240], [1120, 170], [1130, 420], [70, 430], [990, 560], [330, 330]]
const PICTURE_MS = 4200

const lettersOf = (childName: string) => nameLetters(childName) || "MILA"
/** What Katja says when a level starts */
export const skyIntro = (level: number, childName: string) => (level === 0 ? ["trace", wordClip(lettersOf(childName)[0])] : ["sky-pick"])

/** Letters finished on the A–Z board; kept on this device until the board is full */
function readLetters(): string {
  try {
    return [...(localStorage.getItem(KIDS_LETTERS_KEY) ?? "")].filter((c) => LETTERS.includes(c)).join("")
  } catch {
    return ""
  }
}
function saveLetters(letters: string) {
  try {
    localStorage.setItem(KIDS_LETTERS_KEY, letters)
  } catch {}
}

function Picture({ letter }: { letter: string }) {
  const { word, picture } = WORDS[letter]
  return (
    <>
      <svg width="1180" height="820" aria-hidden="true" style={{ ...at(0, 0), pointerEvents: "none" }}>
        {Array.from({ length: 20 }, (_, i) => {
          const a = (i / 20) * Math.PI * 2
          return <g key={i} className={styles.twinkle} style={{ animationDelay: `${(i % 4) * -0.4}s` }}><Star x={865 + Math.cos(a) * 208} y={350 + Math.sin(a) * 208} scale={i % 2 ? 1.1 : 1.7} fill={i % 2 ? "#fff" : "#ffc93c"} /></g>
        })}
      </svg>
      <div className={styles.pop} style={{ ...at(705, 190, 320, 320), display: "grid", placeItems: "center", pointerEvents: "none" }}>{picture}</div>
      <p aria-live="polite" style={{ ...at(615, 580, 500), textAlign: "center", fontSize: 64, lineHeight: 1.2, fontWeight: 700, color: "#fff", pointerEvents: "none" }}>
        <span style={{ color: "#ffc93c" }}>{word[0]}</span>{word.slice(1)}
      </p>
    </>
  )
}

export function SkyGame({ startLevel, stars, autoLevel, childName, onDone, onHome }: GameProps) {
  const name = lettersOf(childName)
  const [level, setLevel] = useState(startLevel)
  /** Position in the name */
  const [index, setIndex] = useState(0)
  /** Letter picked on the board */
  const [picked, setPicked] = useState<string | null>(null)
  const [known, setKnown] = useState(readLetters)
  const [shown, setShown] = useState(false)
  /** How often each letter was written: the help gets less each time */
  const [written, setWritten] = useState<Record<string, number>>({})
  const [round, setRound] = useState(0)
  const run = useRun()
  const named = level === 0
  const won = named && index >= name.length
  const letter = named ? name[index] : picked

  useEffect(() => {
    if (named) preload(["super", "trace-name", ...[...name].map(wordClip)])
  }, [named, name])

  const board = !named && !picked
  useHelp(won ? ["next-yellow"] : board ? ["sky-pick"] : null) // the rest is up to Trace

  const start = (next: number) => {
    run.stop()
    setLevel(next)
    setIndex(0)
    setPicked(null)
    setShown(false)
    setRound((r) => r + 1)
    say(...skyIntro(next, childName))
  }

  const pick = (c: string) => {
    setPicked(c)
    setRound((r) => r + 1)
    say(wordClip(c))
  }

  const finish = async () => {
    if (!letter) return
    const wait = run.start()
    await wait(600)
    setShown(true)
    say(wordClip(letter))
    await wait(PICTURE_MS)
    setShown(false)
    setWritten((w) => ({ ...w, [letter]: (w[letter] ?? 0) + 1 }))
    setRound((r) => r + 1)
    if (named) {
      setIndex(index + 1)
      if (index + 1 < name.length) return say(wordClip(name[index + 1]))
    } else {
      setPicked(null)
      if (known.includes(letter)) return
      const all = known + letter
      setKnown(all)
      saveLetters(all)
      if (all.length < LETTERS.length) return
    }
    fanfare()
    // The recording greets Emilia
    say(named && name === "EMILIA" ? "trace-name" : "super", ...starClip(stars, level))
    onDone(level)
  }

  const clearBoard = () => {
    setKnown("")
    saveLetters("")
  }

  return (
    <Stage background="#2a2360" backdrop="linear-gradient(#221c52 50%, #1f4a4a 50%)">
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#2a2360" />
        <path d="M0 0h1180v430H0z" fill="#221c52" />
        {DOTS.map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 3.5 : 5.5} fill="#ffe9a3" opacity=".8" />)}
        <path d="M0 690q280-90 600-20t580-30v180H0z" fill="#2f6d66" />
        <path d="M0 750q320-60 640 0t540-20v90H0z" fill="#1f4a4a" />
      </Scene>

      {board ? (
        <>
          <h1 style={{ ...at(150, 42, 880), textAlign: "center", color: "#fff", fontSize: 42, lineHeight: 1.2 }}>
            {known.length === LETTERS.length ? "Alle Buchstaben geschafft!" : "Such dir einen Buchstaben aus!"}
          </h1>
          <div style={{ ...at(100, 132, 980), display: "flex", flexWrap: "wrap", gap: "14px 16px", justifyContent: "center" }}>
            {[...LETTERS].map((c) => {
              const got = known.includes(c)
              return (
                <button key={c} type="button" aria-label={got ? `${c}, geschafft` : c} onClick={() => pick(c)} className={styles.press} style={{
                  position: "relative", width: 122, height: 124, borderRadius: 28, background: got ? "#ffc93c" : "#443a8c", display: "grid", placeItems: "center",
                }}>
                  <Glyph text={c} height={94} color={got ? INK : "#cfc6ff"} />
                  {got && (
                    <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" style={at(92, -12)}>
                      <path d={STAR_PATH} fill="#fff" stroke={INK} strokeWidth="1.400" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <>
          <h1 className={styles.srOnly}>Buchstaben</h1>
          <Princess dress="blue" width={180} arm="up" style={at(54, 420)} />
          <svg width="1180" height="820" aria-hidden="true" style={at(0, 0)}>
            <path d="M209 556l56-72" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><Star x={271} y={474} scale={2.6} />
          </svg>
          {letter && (
            <Trace key={`${round}-${letter}`} text={letter} look="sky" help={written[letter] ?? 0} x={shown ? 300 : 410} y={128} scale={shown ? 3 : 3.75} onDone={finish} />
          )}
          {letter && shown && <Picture letter={letter} />}
          {won && (
            <div role="img" aria-label={name} style={{ ...at(270, 200, 870, 300), display: "flex", alignItems: "center", justifyContent: "center" }}>
              {[...name].map((c, i) => (
                <span key={i} className={styles.party} style={{ animationDelay: `${i * -0.14}s` }}>
                  <Glyph text={c} height={Math.min(230, (870 / name.length) * 1.3)} color="#ffc93c" />
                </span>
              ))}
            </div>
          )}
        </>
      )}

      <HomeButton onClick={() => (picked ? start(1) : onHome())} style={at(28, 28)} />
      <SpeakButton onClick={() => (letter ? say(...(shown ? [] : ["trace"]), wordClip(letter), ...(shown ? [] : ["trace-start"])) : say(won ? "next-yellow" : "sky-pick"))} style={at(1064, 28)} />
      <Levels labels={[name, "ABC"]} names={[name, "A bis Z"]} level={level} stars={stars} onPick={start} width={name.length > 7 ? 240 : 170} fontSize={name.length > 7 ? 24 : 30}
        style={at(28, 724)} on={["#ffc93c", INK]} off={["#fff", INK]} />
      {won && (
        <button type="button" onClick={() => start(autoLevel ? 1 : 0)}
          style={{ ...at(890, 716, 262, 84), borderRadius: 42, background: "#ffc93c", fontSize: 32, fontWeight: 700 }}>
          {autoLevel ? "Weiter" : "Noch mal"}
        </button>
      )}
      {board && known.length === LETTERS.length && (
        <button type="button" onClick={clearBoard}
          style={{ ...at(890, 716, 262, 84), borderRadius: 42, background: "#ffc93c", fontSize: 32, fontWeight: 700 }}>
          Von vorn
        </button>
      )}
      {named && !won && <Strip items={[...name]} now={index} dark width={560} style={at(592, 720)} />}
    </Stage>
  )
}
