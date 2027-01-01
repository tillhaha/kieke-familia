// src/app/kids/YogaScenes.tsx
// One yoga exercise as a moving picture on the 1180×820 stage: place, mat, Mila and an animal.
// A scene is drawn from its time in seconds alone; after the end it can simply run on.
import type { ReactNode } from "react"
import { BREATH, REST_HOLD, REST_KEYS, YOGA, breathAt, poseAt, wingsAt } from "@/lib/kidsYoga"
import { Animal } from "./Animals"
import { YogaButterfly, YogaKitten, YogaMouse, YogaPuppy, YogaSnake } from "./YogaAnimals"
import { Crown, YogaMila, YogaMilaSide, YogaMilaSitting } from "./YogaFigures"
import { STAR_PATH, Scene, at } from "./ui"

const Mat = ({ x, width, color, dark }: { x: number; width: number; color: string; dark: string }) => (
  <><path d={`M${x - width / 2} 676h${width}l54 66q4 10-8 10H${x - width / 2 - 46}q-12 0-8-10z`} fill={color} /><path d={`M${x - width / 2 - 54} 742h${width + 108}q4 10-8 10H${x - width / 2 - 46}q-12 0-8-10z`} fill={dark} /></>
)
const cloud = (x: number, y: number, s: number) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0 40a26 26 0 0 1 6-51 40 40 0 0 1 74-12 32 32 0 0 1 44 63z" fill="#fff" opacity=".85" />
/** Light around Mila that grows and shrinks with her breath */
const Glow = ({ x, y, breath, on }: { x: number; y: number; breath: number; on: number }) => (
  <g opacity={on * 0.5}><circle cx={x} cy={y} r={236 + breath * 46} fill="#fff" opacity=".35" /><circle cx={x} cy={y} r={190 + breath * 36} fill="#fff" opacity=".45" /></g>
)
const Grass = ({ light, dark }: { light: string; dark: string }) => <><path d="M0 560q300-60 620-14t560-10v284H0z" fill={light} /><path d="M0 664q320-34 640-4t540-8v168H0z" fill={dark} /></>

/** Where the seconds go: 0–1 while holding, soft at both ends */
const holding = ([from, until]: [number, number], time: number) => Math.max(0, Math.min(1, (time - from + 0.6) / 1.2, (until - time) / 1.2))

function MountainScene({ time }: { time: number }) {
  const on = holding(YOGA.mountain.hold, time)
  const breath = breathAt(YOGA.mountain, time) * on
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#bfe6f7" /><circle cx="960" cy="190" r="58" fill="#ffd978" />{cloud(120, 190, 1)}{cloud(800, 130, 0.7)}
        <path d="M-40 620L250 250l150 190L590 110l220 300 130-120 300 330z" fill="#8fb6dc" /><path d="M590 110l220 300 130-120 300 330H700z" fill="#7da5ce" />
        <path d="M590 110l-86 150 50-22 40 34 42-36 56 26zM250 250l-60 76 44-12 26 24 24-26 34 10zM940 290l-64 60 40-8 24 22 26-22 38 10z" fill="#fff" />
        <Grass light="#9bdc9f" dark="#7fcb8c" /><Mat x={590} width={420} color="#ffb3c7" dark="#f191ab" />
        <Glow x={590} y={450} breath={breath} on={on} />
      </Scene>
      <div style={at(425, 158)}><YogaMila pose={poseAt(YOGA.mountain, time)} breath={breath} width={330} /></div>
      <div style={{ ...at(890, 520), transform: `scale(1 ${1 + breath * 0.025})`, transformOrigin: "50% 100%" }}><Animal kind="bunny" width={170} /></div>
    </>
  )
}

const blob = (x: number, y: number, r: number, color: string) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={color} />

function TreeScene({ time }: { time: number }) {
  const on = holding(YOGA.tree.hold, time)
  const breath = breathAt(YOGA.tree, time) * on
  const pose = poseAt(YOGA.tree, time)
  // Standing on one leg is a little shaky; the crown of the big tree moves in the same wind
  const wind = Math.sin((time / BREATH) * 2 * Math.PI) + Math.sin(time * 2.3) * 0.4
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#cdeef0" />{cloud(420, 170, 0.8)}{cloud(930, 150, 1)}
        <Grass light="#a8dd8f" dark="#8ccf7d" />
        <path d="M150 640q24-120 6-250h64q-14 130 14 250 20 16 40 18H112q22-4 38-18z" fill="#9a6a43" /><path d="M196 390h24q-14 130 14 250 20 16 40 18h-60q-26-120-18-268z" fill="#855835" />
        <g transform={`translate(${wind * 3} 0)`}>{blob(90, 330, 86, "#4fae76")}{blob(290, 330, 88, "#3f9d67")}{blob(190, 250, 116, "#5dbb83")}{blob(250, 380, 70, "#4fae76")}{blob(190, 350, 56, "#5dbb83")}{blob(120, 390, 64, "#5dbb83")}{[[120, 250], [230, 210], [180, 330], [300, 320], [80, 350]].map(([x, y]) => blob(x, y, 13, "#e8465a"))}</g>
        <Mat x={620} width={420} color="#c9b8f2" dark="#ab96e0" /><Glow x={620} y={450} breath={breath} on={on} />
      </Scene>
      <div style={{ ...at(455, 158), transform: `rotate(${wind * 0.75 * pose.sole}deg)`, transformOrigin: "58% 96%" }}><YogaMila pose={pose} breath={breath} width={330} /></div>
      <div style={{ ...at(930, 530), transform: `scale(1 ${1 + breath * 0.025})`, transformOrigin: "50% 100%" }}><Animal kind="fawn" width={170} /></div>
    </>
  )
}

function CatScene({ time }: { time: number }) {
  const breath = breathAt(YOGA.cat, time)
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#ffe9d6" /><circle cx="590" cy="560" r="300" fill="#ffd9b0" /><circle cx="590" cy="560" r="220" fill="#ffcf96" />
        {cloud(130, 210, 0.9)}{cloud(900, 170, 1)}<Grass light="#b9dd9a" dark="#9ccf86" />
        <Mat x={430} width={560} color="#a9d8f0" dark="#86bfde" />
      </Scene>
      <div style={at(150, 190)}><YogaMilaSide pose={poseAt(YOGA.cat, time)} breath={breath} width={530} /></div>
      {/* The kitten watches first and follows a moment later */}
      <div style={at(772, 392)}><YogaKitten round={poseAt(YOGA.cat, time - 0.7).arch / 62} breath={breath} width={330} /></div>
    </>
  )
}

/** Her crown, taken off and laid beside the mat */
const CrownAside = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y}) rotate(-8) scale(1.15) translate(-100 -38)`}><Crown /></g>
const flower = (x: number, y: number, s: number, color: string) => (
  <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0v54" stroke="#3a9a5c" strokeWidth="7" strokeLinecap="round" />{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-19" rx="13" ry="17" fill={color} transform={`rotate(${r})`} />)}<circle r="11" fill="#ffc93c" /></g>
)
const star = (x: number, y: number, size: number, opacity: number) => <path key={`${x}${y}`} d={STAR_PATH} transform={`translate(${x} ${y}) scale(${size / 24}) translate(-12 -12)`} fill="#ffe08a" opacity={opacity} />

function StarScene({ time }: { time: number }) {
  const on = holding(YOGA.star.hold, time)
  const breath = breathAt(YOGA.star, time) * on
  const pose = poseAt(YOGA.star, time)
  const blink = (i: number) => 0.62 + 0.38 * Math.sin(time * (1.3 + pose.twinkle * 3) + i * 1.9)
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#2b2a6e" /><path d="M0 0h1180v300Q590 420 0 300z" fill="#23225e" />
        {[[110, 230, 34], [230, 130, 24], [300, 330, 30], [180, 440, 26], [890, 150, 26], [1010, 260, 36], [900, 380, 28], [1090, 430, 24], [760, 110, 20], [400, 130, 18]].map(([x, y, r], i) => star(x, y, r * (1 + pose.twinkle * 0.3), blink(i)))}
        <path d="M0 590q300-70 620-16t560-14v260H0z" fill="#3f6fa0" /><path d="M0 680q320-34 640-4t540-8v152H0z" fill="#33608f" />
        <Mat x={590} width={440} color="#ffe08a" dark="#e8bd4e" /><Glow x={590} y={450} breath={breath} on={on * 0.55} />
      </Scene>
      <div style={at(425, 158)}><YogaMila pose={pose} breath={breath} time={time} width={330} /></div>
      {/* A star with a face that does the same */}
      <svg viewBox="0 0 24 24" width={190} aria-hidden="true" style={{ ...at(925, 500), overflow: "visible", transform: `rotate(${pose.lean * 2}deg) scale(${0.8 + (pose.armL / 116) * 0.2 + breath * 0.03})` }}>
        <path d={STAR_PATH} fill="#ffc93c" stroke="#ffc93c" strokeWidth="2" strokeLinejoin="round" /><circle cx="9.600" cy="11" r="1.200" fill="#2b1a3d" /><circle cx="14.400" cy="11" r="1.200" fill="#2b1a3d" />
        <circle cx="9.200" cy="10.600" r=".4" fill="#fff" /><circle cx="14" cy="10.600" r=".4" fill="#fff" /><path d="M10.200 13.600q1.800 1.700 3.600 0" fill="none" stroke="#2b1a3d" strokeWidth=".6" strokeLinecap="round" /><circle cx="7.800" cy="13.200" r=".9" fill="#ff9d3c" /><circle cx="16.200" cy="13.200" r=".9" fill="#ff9d3c" />
      </svg>
    </>
  )
}

function DogScene({ time }: { time: number }) {
  const on = holding(YOGA.dog.hold, time)
  const later = poseAt(YOGA.dog, time - 0.6)
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#c9ecfa" />{cloud(150, 170, 1)}{cloud(760, 150, 0.8)}<Grass light="#b4e08f" dark="#97d07c" />
        <path d="M850 560V400l110-90 110 90v160z" fill="#e8835a" /><path d="M826 412l134-112 134 112-20 22-114-94-114 94z" fill="#a8482f" /><path d="M905 560v-70a55 55 0 0 1 110 0v70z" fill="#5c2f22" />
        <Mat x={430} width={560} color="#ffd59a" dark="#ecb566" /><CrownAside x={700} y={722} />
      </Scene>
      <div style={at(160, 190)}><YogaMilaSide pose={poseAt(YOGA.dog, time)} breath={breathAt(YOGA.dog, time) * on} time={time} width={530} crown={false} /></div>
      <div style={at(770, 392)}><YogaPuppy bow={Math.max(0, Math.min(1, (2 - later.torso) / 41))} wag={Math.sin(time * (later.wag > 0 ? 15 : 7)) * (0.5 + later.wag * 0.5)} width={330} /></div>
    </>
  )
}

const palm = (x: number, y: number, s: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-12 0q14-110-6-220h26q16 110 8 220z" fill="#a9743f" />{[-150, -110, -60, -20, 25, 60].map((r) => <path key={r} d="M0 0q50-40 120 6-60-6-120 14z" fill={r % 20 ? "#3a9a6a" : "#4fb878"} transform={`translate(0 -222) rotate(${r})`} />)}</g>
)

function CobraScene({ time }: { time: number }) {
  const on = holding(YOGA.cobra.hold, time)
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#ffe7b8" /><circle cx="600" cy="220" r="80" fill="#ffc861" />
        <path d="M0 540q220-90 480-20t700-50v350H0z" fill="#f7d08a" /><path d="M0 640q320-40 640-6t540-14v200H0z" fill="#efbf6e" />{palm(130, 560, 1.25)}{palm(890, 530, 0.95)}
        <Mat x={430} width={620} color="#b7e3c4" dark="#8cc9a0" /><CrownAside x={752} y={722} />
      </Scene>
      <div style={at(136, 208)}><YogaMilaSide pose={poseAt(YOGA.cobra, time)} breath={breathAt(YOGA.cobra, time) * on} time={time} width={510} crown={false} /></div>
      <div style={at(835, 372)}><YogaSnake up={Math.max(0, poseAt(YOGA.cobra, time - 0.5).torso / 33)} time={time} width={330} /></div>
    </>
  )
}

function ButterflyScene({ time }: { time: number }) {
  const pose = poseAt(YOGA.butterfly, time)
  const on = holding(YOGA.butterfly.hold, time)
  const up = wingsAt(pose)
  const fly = pose.flap
  const friend = (x: number, y: number, i: number, color: string, dark: string, width: number) => (
    <div style={{ ...at(x + Math.sin(time * 0.9 + i) * 34 * fly, y - (90 + Math.sin(time * 1.4 + i * 2) * 26) * fly), transform: `rotate(${Math.sin(time * 0.9 + i) * 9 * fly}deg)` }}>
      <YogaButterfly wings={fly > 0 ? up : 0} color={color} dark={dark} width={width} />
    </div>
  )
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#fde3ef" />{cloud(140, 180, 1)}{cloud(880, 160, 0.9)}<Grass light="#b2e0a0" dark="#96d08a" />
        {flower(120, 560, 1.5, "#e8609a")}{flower(236, 596, 1.1, "#8a6fd6")}{flower(330, 566, 0.9, "#ff9d3c")}{flower(850, 572, 1, "#8a6fd6")}{flower(1010, 560, 1.6, "#ff9d3c")}{flower(1112, 600, 1.1, "#e8609a")}
        <Mat x={590} width={460} color="#a9d8f0" dark="#86bfde" /><Glow x={590} y={500} breath={breathAt(YOGA.butterfly, time) * on} on={on} />
      </Scene>
      <div style={at(410, 152)}><YogaMilaSitting pose={pose} breath={breathAt(YOGA.butterfly, time) * on} width={360} /></div>
      {friend(40, 420, 0, "#ffb23f", "#f58a2c", 160)}{friend(925, 410, 2, "#7cc4f2", "#4b9fd8", 170)}
    </>
  )
}

const mushroom = (x: number, y: number, s: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-20 0q8-50 0-80h40q-8 30 0 80z" fill="#fff3e0" /><path d="M-70-70a70 62 0 0 1 140 0q-70 22-140 0z" fill="#e8465a" /><circle cx="-30" cy="-92" r="10" fill="#fff" /><circle cx="8" cy="-108" r="12" fill="#fff" /><circle cx="40" cy="-84" r="9" fill="#fff" /></g>
)

function MouseScene({ time }: { time: number }) {
  const on = holding(YOGA.mouse.hold, time)
  const breath = breathAt(YOGA.mouse, time) * on
  const small = Math.max(0, Math.min(1, (82 - poseAt(YOGA.mouse, time - 0.6).torso) / 91))
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#d9d3f5" /><circle cx="940" cy="190" r="62" fill="#fff3c4" />{cloud(150, 190, 1)}{cloud(700, 150, 0.7)}
        <Grass light="#a5cfa8" dark="#8abf95" />{mushroom(1080, 640, 1.5)}{mushroom(86, 610, 1.1)}
        <Mat x={440} width={560} color="#f3c3d6" dark="#dd9db8" /><CrownAside x={712} y={722} />
      </Scene>
      <div style={at(190, 190)}><YogaMilaSide pose={poseAt(YOGA.mouse, time)} breath={breath} time={time} width={530} crown={false} /></div>
      <div style={at(800, 452)}><YogaMouse small={small} breath={breath} width={270} /></div>
    </>
  )
}

/** Between two exercises of the lesson: a quiet meadow, only Mila who breathes */
export function RestScene({ rest, time }: { rest: keyof typeof REST_KEYS; time: number }) {
  const on = holding(REST_HOLD, time)
  const breath = breathAt({ hold: REST_HOLD }, time) * on
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#d3eefb" />{cloud(120, 200, 1)}{cloud(330, 130, 0.6)}<Grass light="#b4e3a4" dark="#98d18c" />
        <Mat x={440} width={440} color="#c9b8f2" dark="#ab96e0" /><Glow x={440} y={rest === "sit" ? 500 : 450} breath={breath} on={on} />
      </Scene>
      {rest === "sit"
        ? <div style={at(260, 152)}><YogaMilaSitting pose={poseAt({ keys: REST_KEYS.sit }, time)} breath={breath} width={360} /></div>
        : <div style={at(275, 158)}><YogaMila pose={poseAt({ keys: REST_KEYS.stand }, time)} breath={breath} width={330} /></div>}
    </>
  )
}

export const YOGA_SCENES: Record<keyof typeof YOGA, (time: number) => ReactNode> = {
  mountain: (time) => <MountainScene time={time} />,
  star: (time) => <StarScene time={time} />,
  tree: (time) => <TreeScene time={time} />,
  cat: (time) => <CatScene time={time} />,
  dog: (time) => <DogScene time={time} />,
  cobra: (time) => <CobraScene time={time} />,
  butterfly: (time) => <ButterflyScene time={time} />,
  mouse: (time) => <MouseScene time={time} />,
}
