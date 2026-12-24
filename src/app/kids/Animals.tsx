// src/app/kids/Animals.tsx
// The kids area's own animal characters (original drawings, viewBox 0 0 200 220).
import type { CSSProperties, ReactNode } from "react"
import type { KidsAnimal } from "@/lib/kidsTypes"

const crown = (
    <>
      <path d="M68 42l4-30 17 14 11-20 11 20 17-14 4 30z" fill="#ffc93c"/>
      <path d="M68 42h64v-8q-32 8-65 0z" fill="#f2a516"/>
      <circle cx="100" cy="29" r="5" fill="#e0356f"/>
    </>
)

const bow = (
    <>
      <path d="M142 50l-22-14v28zM142 50l22-14v28z" fill="#e0356f"/>
      <circle cx="142" cy="50" r="7" fill="#b41f54"/>
    </>
)

const DRAWINGS: Record<KidsAnimal, ReactNode> = {
  fox: (
    <>
      <path d="M150 196q44-6 38-46q-4-22-22-26q6 34-26 48z" fill="#f07f2e"/>
      <path d="M188 150q-4-22-22-26q2 14-4 25q12 8 26 1z" fill="#fff3e2"/>
      <path d="M60 214q-6-62 40-62t40 62z" fill="#f07f2e"/>
      <path d="M80 214q-2-44 20-44t20 44z" fill="#fff3e2"/>
      <path d="M34 78L32 14l48 30zM166 78l2-64-48 30z" fill="#f07f2e"/>
      <path d="M44 62l-2-32 26 17zM156 62l2-32-26 17z" fill="#5a2a3c"/>
      <path d="M100 36c46 0 76 28 76 64 0 34-40 60-76 60s-76-26-76-60c0-36 30-64 76-64z" fill="#f58e3c"/>
      <path d="M24 102c22-8 48 0 60 22 6 10 26 10 32 0 12-22 38-30 60-22-2 33-41 58-76 58s-74-25-76-58z" fill="#fff3e2"/>
      <ellipse cx="68" cy="104" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="64" cy="99" r="4.5" fill="#fff"/>
      <circle cx="72" cy="109" r="2" fill="#fff"/>
      <ellipse cx="132" cy="104" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="128" cy="99" r="4.5" fill="#fff"/>
      <circle cx="136" cy="109" r="2" fill="#fff"/>
      <ellipse cx="48" cy="132" rx="11" ry="7" fill="#f9b8a4"/>
      <ellipse cx="152" cy="132" rx="11" ry="7" fill="#f9b8a4"/>
      <ellipse cx="100" cy="122" rx="8" ry="6" fill="#2b1a3d"/>
      <path d="M89 133q6 7 11 0q5 7 11 0" fill="none" stroke="#2b1a3d" strokeWidth="3.5" strokeLinecap="round"/>
    </>
  ),
  bunny: (
    <>
      <path d="M62 60C40 20 44-6 62-4s26 34 26 60zM138 60c22-40 18-66 0-64s-26 34-26 60z" fill="#fbf4ff"/>
      <path d="M68 50C56 24 56 8 64 8s14 22 14 42zM132 50c12-26 12-42 4-42s-14 22-14 42z" fill="#f7a8c4"/>
      <path d="M58 214q-6-60 42-60t42 60z" fill="#fbf4ff"/>
      <path d="M80 214q-2-40 20-40t20 40z" fill="#eadcf5"/>
      <ellipse cx="100" cy="102" rx="72" ry="60" fill="#fbf4ff"/>
      <path d="M172 102c0 34-32 60-72 60-24 0-45-9-58-24 40 14 100 8 128-50 1 5 2 9 2 14z" fill="#eadcf5"/>
      <ellipse cx="68" cy="104" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="64" cy="99" r="4.5" fill="#fff"/>
      <circle cx="72" cy="109" r="2" fill="#fff"/>
      <ellipse cx="132" cy="104" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="128" cy="99" r="4.5" fill="#fff"/>
      <circle cx="136" cy="109" r="2" fill="#fff"/>
      <ellipse cx="52" cy="126" rx="11" ry="7" fill="#f7a8c4"/>
      <ellipse cx="148" cy="126" rx="11" ry="7" fill="#f7a8c4"/>
      <path d="M93 116h14l-7 8z" fill="#e0356f"/>
      <path d="M88 128q6 8 12 0q6 8 12 0" fill="none" stroke="#2b1a3d" strokeWidth="3.5" strokeLinecap="round"/>
    </>
  ),
  chick: (
    <>
      <path d="M84 210v8M116 210v8" stroke="#f2821c" strokeWidth="7" strokeLinecap="round"/>
      <ellipse cx="100" cy="170" rx="50" ry="44" fill="#ffd23f"/>
      <path d="M52 160q-22 6-18 30q18 2 30-14zM148 160q22 6 18 30q-18 2-30-14z" fill="#f5b81f"/>
      <path d="M92 38q-8-22 4-26q-2 10 6 14q4-12 14-10q-10 8-6 24z" fill="#f5b81f"/>
      <circle cx="100" cy="96" r="64" fill="#ffda55"/>
      <path d="M164 96a64 64 0 0 1-116 37q74 14 114-54 2 8 2 17z" fill="#f9c52e"/>
      <ellipse cx="70" cy="94" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="66" cy="89" r="4.5" fill="#fff"/>
      <circle cx="74" cy="99" r="2" fill="#fff"/>
      <ellipse cx="130" cy="94" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="126" cy="89" r="4.5" fill="#fff"/>
      <circle cx="134" cy="99" r="2" fill="#fff"/>
      <ellipse cx="56" cy="116" rx="11" ry="7" fill="#fb9f6b"/>
      <ellipse cx="144" cy="116" rx="11" ry="7" fill="#fb9f6b"/>
      <path d="M84 108q16-10 32 0q-6 18-16 18t-16-18z" fill="#f2821c"/>
      <path d="M84 108q16 8 32 0" fill="none" stroke="#b9560b" strokeWidth="3"/>
    </>
  ),
  seal: (
    <>
      <path d="M30 206q-26-10-22-28q18-2 32 14zM170 206q26-10 22-28q-18-2-32 14z" fill="#c3d2ea"/>
      <path d="M34 214q-4-70 66-70t66 70z" fill="#eef4ff"/>
      <path d="M66 214q0-40 34-40t34 40z" fill="#d6e2f5"/>
      <ellipse cx="100" cy="98" rx="74" ry="62" fill="#f6f9ff"/>
      <path d="M174 98c0 36-33 62-74 62-26 0-48-10-61-26 44 14 106 4 131-54 3 6 4 12 4 18z" fill="#d6e2f5"/>
      <ellipse cx="66" cy="96" rx="14" ry="16" fill="#2b1a3d"/>
      <circle cx="62" cy="91" r="4.5" fill="#fff"/>
      <circle cx="70" cy="101" r="2" fill="#fff"/>
      <ellipse cx="134" cy="96" rx="14" ry="16" fill="#2b1a3d"/>
      <circle cx="130" cy="91" r="4.5" fill="#fff"/>
      <circle cx="138" cy="101" r="2" fill="#fff"/>
      <ellipse cx="46" cy="122" rx="11" ry="7" fill="#f7b6cd"/>
      <ellipse cx="154" cy="122" rx="11" ry="7" fill="#f7b6cd"/>
      <ellipse cx="86" cy="126" rx="17" ry="13" fill="#fff"/>
      <ellipse cx="114" cy="126" rx="17" ry="13" fill="#fff"/>
      <ellipse cx="100" cy="116" rx="9" ry="7" fill="#2b1a3d"/>
      <path d="M92 137q8 7 16 0" fill="none" stroke="#2b1a3d" strokeWidth="3.5" strokeLinecap="round"/>
      <path d="M74 126h-20M76 132l-18 6M126 126h20M124 132l18 6" stroke="#9db0cf" strokeWidth="2.5" strokeLinecap="round"/>
    </>
  ),
  kitten: (
    <>
      <path d="M146 200q40 4 34-34q-2-14 8-20" fill="none" stroke="#8d86a8" strokeWidth="16" strokeLinecap="round"/>
      <path d="M58 214q-6-60 42-60t42 60z" fill="#a9a2c4"/>
      <path d="M80 214q-2-40 20-40t20 40z" fill="#f4f0ff"/>
      <path d="M36 84l-2-58 44 22zM164 84l2-58-44 22z" fill="#a9a2c4"/>
      <path d="M46 68l-2-28 22 12zM154 68l2-28-22 12z" fill="#f7a8c4"/>
      <ellipse cx="100" cy="100" rx="74" ry="60" fill="#b7b0d1"/>
      <path d="M174 100c0 34-33 60-74 60-24 0-46-9-59-24 42 14 102 6 129-50 3 5 4 9 4 14z" fill="#a19abd"/>
      <path d="M100 42v22M84 44l3 17M116 44l-3 17" stroke="#7d759b" strokeWidth="7" strokeLinecap="round"/>
      <ellipse cx="100" cy="130" rx="30" ry="20" fill="#f4f0ff"/>
      <ellipse cx="66" cy="102" rx="12" ry="14" fill="#1f4d4a"/>
      <circle cx="62" cy="97" r="4.5" fill="#fff"/>
      <circle cx="70" cy="107" r="2" fill="#fff"/>
      <ellipse cx="134" cy="102" rx="12" ry="14" fill="#1f4d4a"/>
      <circle cx="130" cy="97" r="4.5" fill="#fff"/>
      <circle cx="138" cy="107" r="2" fill="#fff"/>
      <ellipse cx="48" cy="126" rx="11" ry="7" fill="#f7a8c4"/>
      <ellipse cx="152" cy="126" rx="11" ry="7" fill="#f7a8c4"/>
      <path d="M93 118h14l-7 8z" fill="#e0356f"/>
      <path d="M88 128q6 8 12 0q6 8 12 0" fill="none" stroke="#2b1a3d" strokeWidth="3.5" strokeLinecap="round"/>
    </>
  ),
  fawn: (
    <>
      <path d="M58 214q-6-60 42-60t42 60z" fill="#b9753f"/>
      <path d="M80 214q-2-40 20-40t20 40z" fill="#fde9cf"/>
      <circle cx="70" cy="184" r="5" fill="#fde9cf"/>
      <circle cx="131" cy="180" r="5" fill="#fde9cf"/>
      <circle cx="134" cy="198" r="4" fill="#fde9cf"/>
      <path d="M44 74Q-4 66 4 34q30-6 54 26zM156 74q48-8 40-40q-30-6-54 26z" fill="#b9753f"/>
      <path d="M42 66Q14 60 16 44q18-2 32 16zM158 66q28-6 26-22q-18-2-32 16z" fill="#f7b6a4"/>
      <path d="M100 38c42 0 68 26 68 58 0 38-36 66-68 66s-68-28-68-66c0-32 26-58 68-58z" fill="#c98549"/>
      <path d="M168 96c0 38-36 66-68 66-22 0-44-13-57-33 44 18 96-4 118-59 5 8 7 17 7 26z" fill="#b9753f"/>
      <ellipse cx="100" cy="134" rx="36" ry="26" fill="#fde9cf"/>
      <circle cx="82" cy="60" r="5" fill="#fde9cf"/>
      <circle cx="100" cy="52" r="5" fill="#fde9cf"/>
      <circle cx="118" cy="60" r="5" fill="#fde9cf"/>
      <ellipse cx="64" cy="100" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="60" cy="95" r="4.5" fill="#fff"/>
      <circle cx="68" cy="105" r="2" fill="#fff"/>
      <ellipse cx="136" cy="100" rx="12" ry="14" fill="#2b1a3d"/>
      <circle cx="132" cy="95" r="4.5" fill="#fff"/>
      <circle cx="140" cy="105" r="2" fill="#fff"/>
      <ellipse cx="46" cy="124" rx="11" ry="7" fill="#f39c83"/>
      <ellipse cx="154" cy="124" rx="11" ry="7" fill="#f39c83"/>
      <ellipse cx="100" cy="122" rx="10" ry="7" fill="#2b1a3d"/>
      <path d="M89 134q6 7 11 0q5 7 11 0" fill="none" stroke="#2b1a3d" strokeWidth="3.5" strokeLinecap="round"/>
    </>
  ),
}

export function Animal({ kind, wears, width, style }: {
  kind: KidsAnimal
  wears?: "crown" | "bow"
  width: number
  style?: CSSProperties
}) {
  return (
    <svg viewBox="-4 -8 208 230" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible", ...style }}>
      {DRAWINGS[kind]}
      {wears === "crown" && crown}
      {wears === "bow" && bow}
    </svg>
  )
}
