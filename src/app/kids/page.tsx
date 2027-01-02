// src/app/kids/page.tsx
// Kids area. Opening it locks this device into it (cookie, see src/lib/kidsMode.ts) until a
// parent enters the PIN. Holds the state, counts play time and shows home, the games behind one gate, or one game.
"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/Button"
import { finishLevel, type KidsGame, type KidsState } from "@/lib/kidsTypes"
import { KIDS_FLAG } from "@/lib/kidsMode"
import { BandGame } from "./BandGame"
import { forgetHeard } from "./help"
import { FoxGame } from "./FoxGame"
import { Home } from "./Home"
import { NumbersGame } from "./NumbersGame"
import { PaintGame } from "./PaintGame"
import { SHEETS } from "./paintSheets"
import { SAND_NUMBERS, SandGame } from "./SandGame"
import { SkyGame, skyIntro } from "./SkyGame"
import { StoryGame } from "./StoryGame"
import { useTouchRules } from "./touch"
import { WorldScreen } from "./WorldScreen"
import { YogaGame } from "./YogaGame"
import { PinDialog, sendPin } from "./PinDialog"
import { announce, chime, hush, preload, say, touch } from "./sound"
import styles from "./kids.module.css"
import { INK, Stage, at, type GameProps } from "./ui"
import { WORLDS, gamesIn, type World } from "./worlds"

const GAMES: Record<KidsGame, { component: React.ComponentType<GameProps>; intro: (level: number, childName: string) => string[] }> = {
  numbers: { component: NumbersGame, intro: (l) => [l >= 2 ? "numbers-two" : "numbers"] },
  paint: { component: PaintGame, intro: (l) => (SHEETS[l].byNumbers ? ["paint-numbers", "paint-match"] : ["paint"]) },
  fox: { component: FoxGame, intro: (l) => [l >= 3 ? "fox-apple" : "fox", "fox-arrow"] },
  band: { component: BandGame, intro: (l) => (l ? [] : ["band-free"]) }, // from level 1 on the game itself speaks, then plays the tune,
  story: { component: StoryGame, intro: () => ["story-which"] },
  sand: { component: SandGame, intro: (l) => ["trace", `n${SAND_NUMBERS[l][0]}`, "trace-start"] },
  sky: { component: SkyGame, intro: (l, name) => [...skyIntro(l, name), ...(l ? [] : ["trace-start"])] },
  yoga: { component: YogaGame, intro: () => ["yoga-choose"] },
}
/** How often play time is reported */
const BEAT_S = 15
/** Katja says so this long before the time is over */
const SOON_S = 120

const setFlag = (on: boolean) => {
  try {
    if (on) localStorage.setItem(KIDS_FLAG, "1")
    else localStorage.removeItem(KIDS_FLAG)
  } catch {}
}

export default function KidsPage() {
  useTouchRules()
  const [kids, setKids] = useState<KidsState | null>(null)
  const [problem, setProblem] = useState<"setup" | "error" | null>(null)
  const [game, setGame] = useState<KidsGame | null>(null)
  const [world, setWorld] = useState<World | null>(null)
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    fetch("/api/kids/enter", { method: "POST" })
      .then(async (res) => {
        if (res.status === 401) return window.location.assign("/?callbackUrl=/kids")
        if (!res.ok) return setProblem(res.status === 404 || res.status === 403 ? "setup" : "error")
        const data: { kids: KidsState; wasActive: boolean } = await res.json()
        setFlag(true)
        // Load the page afresh once, so "back" can't show family pages from the router's memory
        if (!data.wasActive) return window.location.replace("/kids")
        setKids(data.kids)
      })
      .catch(() => setProblem("error"))
  }, [])

  const ready = !!kids
  useEffect(() => {
    if (ready) preload(["hello", "numbers", "paint", "fox", "band", "story-which", "trace", "time-soon", "time-over", "star", "next-yellow", "help-glow", ...WORLDS.map((w) => `gate-${w}`)])
  }, [ready])

  // ── Play time ──
  const secondsLeft = kids?.secondsLeft
  const timeUp = secondsLeft === 0
  const soon = !timeUp && secondsLeft != null && secondsLeft <= SOON_S
  const counting = ready && !timeUp
  const unsent = useRef(0)
  useEffect(() => {
    if (!counting) return
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return
      const seconds = Math.min(unsent.current + BEAT_S, 120)
      unsent.current = 0
      try {
        const res = await fetch("/api/kids/play", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ seconds }),
        })
        if (!res.ok) throw new Error()
        const time = await res.json()
        setKids((k) => k && { ...k, ...time })
      } catch {
        // Offline: count on here and report it later
        unsent.current = Math.min(unsent.current + seconds, 120)
        setKids((k) => k && { ...k, secondsLeft: k.secondsLeft === null ? null : Math.max(0, k.secondsLeft - BEAT_S) })
      }
    }, BEAT_S * 1000)
    return () => clearInterval(timer)
  }, [counting])

  const goHome = useCallback(() => {
    hush()
    setGame(null)
    if (timeUp) announce("time-over")
  }, [timeUp])

  // The clock only talks, it never stops a game: 2 minutes before, at the end, and again
  // each time the child leaves a game after that
  const playing = game !== null
  useEffect(() => {
    if (soon) announce("time-soon")
  }, [soon])
  useEffect(() => {
    if (timeUp) announce("time-over")
  }, [timeUp])

  // A device that stayed open overnight gets the new day's time when it wakes up
  useEffect(() => {
    if (!ready) return
    const refresh = () => {
      if (document.visibilityState !== "visible") return
      fetch("/api/kids").then((r) => (r.ok ? r.json() : null)).then((d) => d?.kids && setKids(d.kids)).catch(() => {})
    }
    document.addEventListener("visibilitychange", refresh)
    return () => document.removeEventListener("visibilitychange", refresh)
  }, [ready])

  const leave = (to: string) => {
    setFlag(false)
    window.location.assign(to) // full load: nothing of the kids area stays in memory
  }

  if (problem) {
    return (
      <div className={styles.message}>
        <h1>Kinderbereich</h1>
        <p>{problem === "setup" ? "Der Kinderbereich ist noch nicht eingerichtet." : "Der Kinderbereich konnte nicht geladen werden."}</p>
        {problem === "setup" ? (
          <Button variant="primary" onClick={() => sendPin("", "exit").catch(() => {}).then(() => leave("/settings?section=kids"))}>Jetzt einrichten</Button>
        ) : (
          <Button variant="primary" onClick={() => window.location.reload()}>Noch einmal versuchen</Button>
        )}
      </div>
    )
  }
  if (!kids) return <div className={styles.window} style={{ background: "#7fd0ee" }} aria-busy="true" />

  const openGame = (g: KidsGame) => {
    setGame(g)
    forgetHeard()
    say(...GAMES[g].intro(kids.games[g].level, kids.childName))
  }
  const Game = game && GAMES[game].component
  return (
    <div onPointerDownCapture={() => touch(true)} onPointerMoveCapture={() => touch(false)} onContextMenu={(e) => e.preventDefault()}>
      {game && Game ? (
        <Game childName={kids.childName} startLevel={kids.games[game].level} stars={kids.games[game].stars} autoLevel={kids.autoLevel} onHome={goHome}
          onDone={(level) => {
            setKids((k) => k && { ...k, games: finishLevel(k.games, game, level, k.autoLevel) })
            fetch("/api/kids/progress", {
              method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game, level }),
            }).catch(() => {})
          }} />
      ) : world ? (
        <WorldScreen world={world} kids={kids} onOpen={openGame} onBack={() => {
          hush()
          setWorld(null)
        }} />
      ) : (
        <Home kids={kids} onLock={() => setLocked(true)} onOpen={(w) => {
          hush()
          chime()
          const games = gamesIn(w, kids.games)
          if (games.length === 1) openGame(games[0]) // nothing to choose
          else {
            setWorld(w)
            say(`gate-${w}`)
          }
        }} />
      )}
      {playing && timeUp && (
        <div style={{ position: "fixed", inset: 0, zIndex: 310, pointerEvents: "none" }}>
          <Stage background="transparent">
            <p role="status" className={styles.toast} style={{
              ...at(340, 8, 500), padding: "10px 24px", borderRadius: 24, background: "#fff", color: INK,
              fontSize: 24, fontWeight: 700, textAlign: "center", boxShadow: "0 6px 0 rgba(43,26,61,.25)",
            }}>Die Spielzeit ist um.</p>
          </Stage>
        </div>
      )}
      {locked && (
        <PinDialog limited={kids.minutesPerDay > 0} onClose={() => setLocked(false)} onLeave={() => leave("/")}
          onExtended={(k) => {
            setKids(k)
            setLocked(false)
          }} />
      )}
    </div>
  )
}
