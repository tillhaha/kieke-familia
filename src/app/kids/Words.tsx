// src/app/kids/Words.tsx
// One word with a picture for every letter ("A wie Affe"), for "Milas Sternenschrift".
"use client"

import type { ReactNode } from "react"
import { Animal } from "./Animals"
import { clipText } from "./sound"
import { Dragon, RAINBOW, Unicorn } from "./StoryFigures"
import { Cake } from "./StoryScenes"
import { INK } from "./ui"

/** Eyes, cheeks and (unless `mouth` is false) a smile, for a face around x = 100 */
function Face({ y, dx = 28, cheeks = "#f39c83", mouth = y + 34 }: { y: number; dx?: number; cheeks?: string; mouth?: number | false }) {
  return (
    <>
      {[100 - dx, 100 + dx].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx="10" ry="12.500" fill={INK} />
          <circle cx={x - 3.5} cy={y - 4.5} r="4" fill="#fff" /><circle cx={x + 3.5} cy={y + 4.5} r="1.800" fill="#fff" />
        </g>
      ))}
      <ellipse cx={100 - dx - 18} cy={y + 21} rx="9" ry="6" fill={cheeks} /><ellipse cx={100 + dx + 18} cy={y + 21} rx="9" ry="6" fill={cheeks} />
      {mouth !== false && <path d={`M86 ${mouth}q14 13 28 0`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />}
    </>
  )
}

/** All drawn in a 200×200 box */
const DRAWINGS = {
  ape: (
    <>
      <circle cx="28" cy="96" r="24" fill="#8a5a3a" /><circle cx="172" cy="96" r="24" fill="#8a5a3a" />
      <circle cx="28" cy="96" r="13" fill="#f7cfa8" /><circle cx="172" cy="96" r="13" fill="#f7cfa8" />
      <ellipse cx="100" cy="98" rx="76" ry="70" fill="#8a5a3a" />
      <path d="M88 30q12-20 24-4" fill="none" stroke="#8a5a3a" strokeWidth="10" strokeLinecap="round" />
      <path d="M100 74c14-22 52-14 52 18 0 14-8 20-8 26 0 26-24 40-44 40s-44-14-44-40c0-6-8-12-8-26 0-32 38-40 52-18z" fill="#f7cfa8" />
      <Face y={92} />
      <circle cx="95" cy="112" r="3" fill="#8a5a3a" /><circle cx="105" cy="112" r="3" fill="#8a5a3a" />
    </>
  ),
  ball: (
    <>
      <circle cx="100" cy="100" r="80" fill="#fff" />
      <path d="M100 100L60 31a80 80 0 0 1 80 0zM100 100h80a80 80 0 0 1-40 69zM100 100l-40 69a80 80 0 0 1-40-69z" fill="#e8465a" />
      <path d="M100 100l40-69a80 80 0 0 1 40 69z" fill="#ffc93c" /><path d="M100 100l40 69a80 80 0 0 1-80 0z" fill="#3f8fd6" />
      <path d="M100 100H20a80 80 0 0 1 40-69z" fill="#4fb878" />
      <circle cx="100" cy="100" r="15" fill="#fff" />
      <path d="M46 62q12-22 34-30" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".7" />
    </>
  ),
  clown: (
    <>
      <path d="M66 52L100-14l34 66z" fill="#3f8fd6" />
      <circle cx="100" cy="-12" r="12" fill="#ffc93c" /><circle cx="94" cy="28" r="6" fill="#ffc93c" /><circle cx="112" cy="40" r="6" fill="#ffc93c" />
      {[[34, 74], [22, 104], [38, 132], [166, 74], [178, 104], [162, 132]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="25" fill="#ff9d3c" />)}
      <ellipse cx="100" cy="112" rx="66" ry="64" fill="#fbd9bd" />
      <path d="M62 140q38-14 76 0-4 32-38 32t-38-32z" fill="#fff" />
      <Face y={98} mouth={false} />
      <circle cx="100" cy="122" r="14" fill="#e8465a" /><circle cx="95" cy="117" r="4" fill="#fff" opacity=".7" />
      <path d="M78 146q22 20 44 0" fill="none" stroke="#e8465a" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  gift: (
    <>
      <path d="M100 50C60 0 26 26 44 48q14 14 56 6zM100 50c40-50 74-24 56-2q-14 14-56 6z" fill="#ffc93c" stroke="#f0b026" strokeWidth="5" />
      <path d="M28 90h144v90H28z" fill="#e0356f" /><path d="M100 90h72v90h-72z" fill="#c9265e" />
      <path d="M18 54h164v40H18z" fill="#f583ad" /><path d="M84 54h32v126H84z" fill="#ffc93c" />
      {[[50, 120], [150, 130], [56, 160], [146, 164]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#ffd9e7" />)}
    </>
  ),
  hedgehog: (
    <>
      <path d="M100 14l14 16 18-12 7 20 22-4-1 22 22 4-9 20 19 12-15 16 14 17-21 9 5 22-23 2-4 18H52l-4-18-23-2 5-22-21-9 14-17L8 92l19-12-9-20 22-4-1-22 22 4 7-20 18 12z" fill="#7a4a2b" />
      <path d="M100 32l10 14 14-10 6 16 18-2-1 18 18 5-8 16 12 14-13 12 7 16-18 6H55l-18-6 7-16-13-12 12-14-8-16 18-5-1-18 18 2 6-16 14 10z" fill="#936039" />
      <ellipse cx="100" cy="124" rx="62" ry="50" fill="#fbdcb4" />
      <path d="M38 124q0-46 34-46 16 0 28 14 12-14 28-14 34 0 34 46-20-22-62-22t-62 22z" fill="#936039" />
      <Face y={122} mouth={150} />
      <ellipse cx="100" cy="139" rx="9" ry="7" fill={INK} />
    </>
  ),
  yoyo: (
    <>
      <path d="M118 84C150 40 130 14 104 18" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="96" cy="19" r="9" fill="none" stroke="#fff" strokeWidth="6" />
      <circle cx="96" cy="122" r="66" fill="#3f8fd6" /><circle cx="96" cy="122" r="48" fill="#6cb8ea" />
      <path d="M96 86l10 23 25 3-19 17 5 25-21-13-21 13 5-25-19-17 25-3z" fill="#ffc93c" />
    </>
  ),
  lion: (
    <>
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={100 + Math.cos((i * Math.PI) / 6) * 62} cy={102 + Math.sin((i * Math.PI) / 6) * 60} r="28" fill={i % 2 ? "#d9772a" : "#ec8c34"} />)}
      <circle cx="54" cy="58" r="17" fill="#ffc45c" /><circle cx="146" cy="58" r="17" fill="#ffc45c" />
      <circle cx="54" cy="58" r="8" fill="#f39c83" /><circle cx="146" cy="58" r="8" fill="#f39c83" />
      <ellipse cx="100" cy="106" rx="60" ry="55" fill="#ffc45c" />
      <ellipse cx="100" cy="132" rx="30" ry="21" fill="#ffeecb" />
      <Face y={98} mouth={false} />
      <path d="M90 116h20l-10 11z" fill="#8a4a2b" />
      <path d="M86 134q7 9 14 0 7 9 14 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  mouse: (
    <>
      <circle cx="46" cy="56" r="36" fill="#b3b1c4" /><circle cx="154" cy="56" r="36" fill="#b3b1c4" />
      <circle cx="46" cy="56" r="22" fill="#f9b3cd" /><circle cx="154" cy="56" r="22" fill="#f9b3cd" />
      <ellipse cx="100" cy="116" rx="66" ry="60" fill="#c9c7d8" />
      <Face y={110} cheeks="#f7a8c4" mouth={146} />
      <circle cx="100" cy="134" r="8" fill="#f583ad" />
      <path d="M66 136l-34-6M66 144l-32 6M134 136l34-6M134 144l32 6" stroke="#8d8ba3" strokeWidth="3.500" strokeLinecap="round" />
    </>
  ),
  hippo: (
    <>
      <circle cx="50" cy="42" r="19" fill="#8f86c4" /><circle cx="150" cy="42" r="19" fill="#8f86c4" />
      <circle cx="50" cy="42" r="9" fill="#f7b9cf" /><circle cx="150" cy="42" r="9" fill="#f7b9cf" />
      <path d="M100 26c40 0 58 26 58 60 0 20 18 28 18 54 0 30-34 44-76 44s-76-14-76-44c0-26 18-34 18-54 0-34 18-60 58-60z" fill="#a69dd8" />
      <ellipse cx="100" cy="140" rx="70" ry="40" fill="#c0b8ea" />
      <Face y={80} dx={26} mouth={false} />
      <ellipse cx="74" cy="124" rx="8" ry="6" fill="#7a70b4" /><ellipse cx="126" cy="124" rx="8" ry="6" fill="#7a70b4" />
      <path d="M62 146q38 26 76 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M78 154v13h13v-9zM122 154v13h-13v-9z" fill="#fff" />
    </>
  ),
  octopus: (
    <>
      <path d="M48 116q-6 40-34 40M66 126q0 44-22 54M88 130q2 40-8 56M112 130q-2 40 8 56M134 126q0 44 22 54M152 116q6 40 34 40" fill="none" stroke="#e67a35" strokeWidth="19" strokeLinecap="round" />
      <ellipse cx="100" cy="84" rx="66" ry="66" fill="#ff9d5c" />
      <path d="M36 98q8 44 64 46 56-2 64-46z" fill="#ff9d5c" />
      <circle cx="64" cy="40" r="8" fill="#ffc194" /><circle cx="88" cy="30" r="5" fill="#ffc194" /><circle cx="132" cy="38" r="7" fill="#ffc194" />
      <Face y={88} cheeks="#e8604a" />
    </>
  ),
  penguin: (
    <>
      <path d="M38 104q-28 20-24 50 22-2 32-22zM162 104q28 20 24 50-22-2-32-22z" fill="#232a52" />
      <path d="M100 12c50 0 68 40 68 90 0 48-24 82-68 82s-68-34-68-82c0-50 18-90 68-90z" fill="#34406f" />
      <path d="M100 60c10-24 48-16 48 18 0 12-6 18-6 32 0 40-16 62-42 62s-42-22-42-62c0-14-6-20-6-32 0-34 38-42 48-18z" fill="#fff" />
      <Face y={82} dx={24} cheeks="#f7a8c4" mouth={false} />
      <path d="M86 98h28l-14 17z" fill="#ff9d3c" />
      <path d="M58 186q16-18 34 0zM108 186q16-18 34 0z" fill="#ff9d3c" />
    </>
  ),
  jellyfish: (
    <>
      <path d="M50 104q-14 20 0 40t0 40M76 108q-14 22 0 42t0 40M100 108q14 22 0 42t0 40M124 108q-14 22 0 42t0 40M150 104q14 20 0 40t0 40" fill="none" stroke="#c89bf0" strokeWidth="9" strokeLinecap="round" />
      <path d="M22 106c0-56 34-92 78-92s78 36 78 92q-13 16-26 0-13 16-26 0-13 16-26 0-13 16-26 0-13 16-26 0-13 16-26 0z" fill="#e3b8fb" />
      <path d="M46 62q12-26 36-32" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".75" />
      <Face y={72} cheeks="#f583ad" mouth={90} />
    </>
  ),
  sun: (
    <>
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M88 36L100 4l12 32z" fill={i % 2 ? "#ff9d3c" : "#ffc93c"} transform={`rotate(${i * 30} 100 100)`} />)}
      <circle cx="100" cy="100" r="60" fill="#ffd95e" />
      <Face y={92} dx={24} mouth={118} />
    </>
  ),
  owl: (
    <>
      <path d="M42 26l28 20h60l28-20q4 34-2 50H44q-6-16-2-50z" fill="#8a5a3a" />
      <path d="M100 34c46 0 66 32 66 78 0 44-26 72-66 72s-66-28-66-72c0-46 20-78 66-78z" fill="#a8734a" />
      <path d="M34 104q-10 44 20 66 16-30 0-70zM166 104q10 44-20 66-16-30 0-70z" fill="#7a4a2b" />
      <ellipse cx="100" cy="146" rx="38" ry="34" fill="#f2d3a6" />
      <path d="M78 132q7 8 14 0M108 132q7 8 14 0M93 148q7 8 14 0M78 160q7 8 14 0M108 160q7 8 14 0" fill="none" stroke="#c99c66" strokeWidth="4" strokeLinecap="round" />
      <circle cx="72" cy="86" r="29" fill="#fff3dd" /><circle cx="128" cy="86" r="29" fill="#fff3dd" />
      <circle cx="74" cy="87" r="16" fill={INK} /><circle cx="126" cy="87" r="16" fill={INK} />
      <circle cx="69" cy="81" r="6" fill="#fff" /><circle cx="121" cy="81" r="6" fill="#fff" />
      <path d="M89 100h22l-11 18z" fill="#ff9d3c" />
      <path d="M78 184v8M90 184v8M110 184v8M122 184v8" stroke="#ff9d3c" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  bird: (
    <>
      <path d="M154 122l42-18-10 28 12 22-46-6z" fill="#2f78bd" />
      <path d="M96 40q-4-20 10-26 0 10 8 12 6-8 16-4-10 8-10 20z" fill="#2f78bd" />
      <path d="M98 34c50 0 72 38 72 76 0 40-30 66-74 66s-74-28-74-70 26-72 76-72z" fill="#5aa9e6" />
      <path d="M44 146q14-34 52-34t54 34q-18 30-54 30t-52-30z" fill="#e3f3ff" />
      <path d="M150 96q-34-4-42 28 30 20 52-2z" fill="#2f78bd" />
      <ellipse cx="60" cy="88" rx="10" ry="12.500" fill={INK} /><circle cx="56.500" cy="83.500" r="4" fill="#fff" />
      <ellipse cx="104" cy="86" rx="10" ry="12.500" fill={INK} /><circle cx="100.500" cy="81.500" r="4" fill="#fff" />
      <path d="M68 98l28-1-15 20z" fill="#ffb347" />
      <ellipse cx="42" cy="108" rx="9" ry="6" fill="#f7a8c4" />
      <path d="M80 176v14M112 176v14" stroke="#ffb347" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  whale: (
    <>
      <path d="M78 46V28M78 30q-4-20-24-14M78 30q4-20 24-14" fill="none" stroke="#bfe9fa" strokeWidth="8" strokeLinecap="round" />
      <path d="M150 112q14-20 10-44-22-2-24-24 22-4 32 12 8-18 30-16 0 24-22 30 6 40-14 72z" fill="#2f78bd" />
      <path d="M10 114c0-40 32-64 72-64 46 0 58 34 92 40-4 56-40 92-92 92-44 0-72-28-72-68z" fill="#4a98d0" />
      <path d="M12 126q58 22 116-4 14 24-6 48-18 12-40 12-60 0-70-56z" fill="#e3f3ff" />
      <path d="M34 142q0 20 8 32M58 146q0 20 6 34M84 144q2 20 0 36" fill="none" stroke="#b5d8f2" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="48" cy="100" rx="9" ry="11" fill={INK} /><circle cx="45" cy="96" r="3.500" fill="#fff" />
      <ellipse cx="66" cy="117" rx="9" ry="6" fill="#f7a8c4" />
      <path d="M100 138q28 6 30 34-26 0-36-22z" fill="#2f78bd" />
    </>
  ),
  xylophone: (
    <>
      <path d="M14 62L186 84M14 138l172-22" stroke="#a8734a" strokeWidth="12" strokeLinecap="round" />
      {RAINBOW.map((c, i) => <rect key={c} x={18 + i * 28} y={36 + i * 8} width="23" height={128 - i * 16} rx="8" fill={c} />)}
      {RAINBOW.map((c, i) => <g key={c} fill="#fff"><circle cx={29.5 + i * 28} cy={62 + i * 4.6} r="4" /><circle cx={29.5 + i * 28} cy={138 - i * 4.6} r="4" /></g>)}
      <path d="M92 186L176 148M74 160l72 32" stroke="#7a4a2b" strokeWidth="7" strokeLinecap="round" />
      <circle cx="84" cy="189" r="11" fill="#f583ad" /><circle cx="66" cy="156" r="11" fill="#ffc93c" />
    </>
  ),
  yak: (
    <>
      <path d="M46 62Q8 58 14 16q26 4 48 30zM154 62q38-4 32-46-26 4-48 30z" fill="#f2e3c6" />
      <path d="M100 26c48 0 74 30 74 74 0 38-8 66-20 84l-12-14-12 18-14-14-16 16-16-16-14 14-12-18-12 14C34 166 26 138 26 100c0-44 26-74 74-74z" fill="#7a4a2b" />
      <ellipse cx="100" cy="106" rx="52" ry="50" fill="#a8734a" />
      <path d="M60 78q-2-44 40-46 42 2 40 46-12-14-20-14-4 12-20 16-16-4-20-16-8 0-20 14z" fill="#64391f" />
      <ellipse cx="100" cy="136" rx="36" ry="24" fill="#f2d3a6" />
      <Face y={100} dx={26} mouth={false} />
      <ellipse cx="88" cy="128" rx="5" ry="4" fill="#8a5a3a" /><ellipse cx="112" cy="128" rx="5" ry="4" fill="#8a5a3a" />
      <path d="M86 142q14 11 28 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  zebra: (
    <>
      <path d="M52 58Q36 22 50 6q24 10 30 40zM148 58q16-36 2-52-24 10-30 40z" fill="#fff" />
      <path d="M56 46Q48 26 54 16q12 8 16 26zM144 46q8-20 2-30-12 8-16 26z" fill="#f7b9cf" />
      <path d="M100 30c42 0 56 28 56 60 0 24-12 34-14 56-2 26-18 40-42 40s-40-14-42-40c-2-22-14-32-14-56 0-32 14-60 56-60z" fill="#fff" />
      <path d="M86 42l14 30 14-30zM46 74q18 0 26 12-16 4-28 2zM154 74q-18 0-26 12 16 4 28 2zM48 108q14-2 22 6-8 8-18 8zM152 108q-14-2-22 6 8 8 18 8z" fill={INK} />
      <path d="M78 30q2-26 22-28 20 2 22 28-22-10-44 0z" fill={INK} />
      <ellipse cx="100" cy="154" rx="36" ry="28" fill="#4a4163" />
      <Face y={100} dx={24} cheeks="#f7a8c4" mouth={false} />
      <ellipse cx="88" cy="146" rx="5" ry="4" fill="#fff" opacity=".6" /><ellipse cx="112" cy="146" rx="5" ry="4" fill="#fff" opacity=".6" />
      <path d="M84 162q16 12 32 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
}

const own = (name: keyof typeof DRAWINGS) => (
  <svg viewBox="0 0 200 200" width="280" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>{DRAWINGS[name]}</svg>
)

export const WORDS: Record<string, { word: string; picture: ReactNode }> = {
  A: { word: "Affe", picture: own("ape") },
  B: { word: "Ball", picture: own("ball") },
  C: { word: "Clown", picture: own("clown") },
  D: { word: "Drache", picture: <Dragon width={250} /> },
  E: { word: "Einhorn", picture: <Unicorn width={220} /> },
  F: { word: "Fuchs", picture: <Animal kind="fox" width={250} /> },
  G: { word: "Geschenk", picture: own("gift") },
  H: { word: "Hase", picture: <Animal kind="bunny" width={240} /> },
  I: { word: "Igel", picture: own("hedgehog") },
  J: { word: "Jojo", picture: own("yoyo") },
  K: { word: "Katze", picture: <Animal kind="kitten" width={250} /> },
  L: { word: "Löwe", picture: own("lion") },
  M: { word: "Maus", picture: own("mouse") },
  N: { word: "Nilpferd", picture: own("hippo") },
  O: { word: "Oktopus", picture: own("octopus") },
  P: { word: "Pinguin", picture: own("penguin") },
  Q: { word: "Qualle", picture: own("jellyfish") },
  R: { word: "Robbe", picture: <Animal kind="seal" width={250} /> },
  S: { word: "Sonne", picture: own("sun") },
  T: { word: "Torte", picture: <Cake size={270} /> },
  U: { word: "Uhu", picture: own("owl") },
  V: { word: "Vogel", picture: own("bird") },
  W: { word: "Wal", picture: own("whale") },
  X: { word: "Xylophon", picture: own("xylophone") },
  Y: { word: "Yak", picture: own("yak") },
  Z: { word: "Zebra", picture: own("zebra") },
}

/** Clip of "A wie Affe" */
export const wordClip = (letter: string) => `word-${letter.toLowerCase()}`
Object.entries(WORDS).forEach(([letter, { word }]) => clipText(wordClip(letter), `${letter} wie ${word}.`))
