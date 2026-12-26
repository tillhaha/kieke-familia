// src/app/kids/paintSheets.ts
// The colouring sheets, 800×640 units. A sheet is a list of closed areas from back to front;
// each one can be filled, and hides the lines of the areas behind it. Own drawings only.
// Sheets are the levels of the painting game: new ones go to the end, or saved stars move.

/** `details` are lines without an area of their own; `small` = small digit */
export type Area = { key: string; d: string; details?: string; number?: [colour: number, x: number, y: number, small?: boolean] }
export type Sheet = { label: string; areas: Area[]; eyes: [x1: number, x2: number, y: number, size?: number]; nose?: string }

const SKY = "M0 0h800v640H0z"
const ell = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`
/** The path and its mirror image, as one area. Only for paths of absolute "x y" pairs. */
const both = (d: string) => d + d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${800 - Number(x)} ${y}`)
const pair = (x: number, y: number, rx: number, ry = rx) => ell(x, y, rx, ry) + ell(800 - x, y, rx, ry)
const round = (n: number) => Math.round(n * 10) / 10
const spot = (x: number, y: number, r: number, turn: number) => `${round(x + r * Math.sin(turn))} ${round(y - r * Math.cos(turn))}`
const star = (x: number, y: number, r: number) =>
  `M${Array.from({ length: 10 }, (_, i) => spot(x, y, i % 2 ? r * 0.48 : r, (i * Math.PI) / 5)).join("L")}z`
const flower = (x: number, y: number, r: number) => {
  const p = Array.from({ length: 6 }, (_, i) => spot(x, y, r * 0.62, (i * Math.PI) / 3))
  return `M${p[5]}${p.map((q) => `A${round(r * 0.34)} ${round(r * 0.34)} 0 0 1 ${q}`).join("")}z`
}
const heart = (x: number, y: number, s: number) =>
  `M${x} ${y + 9 * s}C${x - 8 * s} ${y + 3 * s} ${x - 9 * s} ${y - s} ${x - 8 * s} ${y - 4 * s}C${x - 7 * s} ${y - 8 * s} ${x - 2 * s} ${y - 8 * s} ${x} ${y - 4 * s}C${x + 2 * s} ${y - 8 * s} ${x + 7 * s} ${y - 8 * s} ${x + 8 * s} ${y - 4 * s}C${x + 9 * s} ${y - s} ${x + 8 * s} ${y + 3 * s} ${x} ${y + 9 * s}z`
const FRINGE = "M302 200C296 112 356 84 410 88C472 92 506 134 498 200C462 186 430 164 412 130C390 164 344 186 302 200Z"

const CHICK: Sheet = {
  label: "Ausmalbild: Küken im Ei",
  areas: [
    { key: "sky", d: "M0 0h800v640H0z" },
    { key: "sun", d: "M90 120a62 62 0 1 0 124 0a62 62 0 1 0-124 0z" },
    { key: "hill", d: "M-10 500q220-60 420-20t400-30v240H-10z" },
    { key: "wings", d: "M262 350q-96 0-104 90 60 26 130-20zM538 350q96 0 104 90-60 26-130-20z" },
    { key: "body", d: "M400 290c96 0 152 70 152 150s-60 130-152 130-152-50-152-130 56-150 152-150z" },
    { key: "head", d: "M400 76c82 0 134 56 134 126s-54 124-134 124-134-54-134-124S318 76 400 76z", details: "M392 76q-14-34 6-52M408 76q4-26 26-30" },
    { key: "egg", d: "M236 440l41 44 41-44 41 44 41-44 41 44 41-44 41 44 41-44q14 166-164 170-178-4-164-170z" },
    { key: "beak", d: "M358 226q42-26 84 0-14 44-42 44t-42-44z" },
  ],
  eyes: [346, 454, 190],
}

const PRINCESS: Sheet = {
  label: "Ausmalbild: Hasenprinzessin vor einem Schloss",
  areas: [
    { key: "sky", d: "M0 0h800v640H0z", number: [4, 90, 90] },
    { key: "castle", d: "M540 470V250l34-44 34 44v40h24v-24h22v24h22v-24h22v24h24V250l34-44 34 44V470z", details: "M642 470v-88q23-32 46 0v88", number: [7, 574, 330] },
    { key: "hill", d: "M-10 470q220-90 420-30t400-30v240H-10z", number: [3, 90, 560] },
    { key: "ear1", d: "M250 180C196 90 210 14 244 16s44 80 46 150z", number: [6, 252, 70] },
    { key: "ear2", d: "M354 180c54-90 40-166 6-164s-44 80-46 150z", number: [6, 352, 70] },
    { key: "arms", d: "M250 366q-86 26-92 96 24 26 50-2 8-40 52-56zM354 366q86 26 92 96-24 26-50-2-8-40-52-56z", number: [1, 187, 440, true] },
    { key: "dress", d: "M302 324q-60 0-72 46L142 600q160 50 320 0L374 370q-12-46-72-46z", number: [5, 302, 450] },
    { key: "hem", d: "M160 552q142 48 284 0l18 48q-160 50-320 0z", number: [2, 302, 618, true] },
    { key: "head", d: "M302 146c74 0 122 42 122 98s-50 100-122 100-122-44-122-100 48-98 122-98z", details: "M282 268q10 12 20 0 10 12 20 0" },
    { key: "crown", d: "M236 160l-10-74 42 34 34-52 34 52 42-34-10 74q-66 18-132 0z", number: [2, 302, 140] },
  ],
  eyes: [252, 352, 238],
  nose: "M292 252h20l-10 11z",
}

const KITTEN: Sheet = {
  label: "Ausmalbild: Kätzchen mit Schleife",
  areas: [
    { key: "wall", d: SKY },
    { key: "hearts", d: heart(110, 120, 5) + heart(690, 150, 5) + heart(120, 330, 3.5) },
    { key: "rug", d: ell(400, 586, 330, 64) },
    { key: "tail", d: "M490 556C640 590 710 470 650 400C622 370 586 396 608 426C636 462 590 516 490 490Z" },
    { key: "body", d: "M400 320C500 320 534 470 522 590C480 616 320 616 278 590C266 470 300 320 400 320Z" },
    { key: "belly", d: ell(400, 492, 60, 78) },
    { key: "paws", d: pair(338, 588, 50, 30) },
    { key: "ears", d: both("M250 200L238 58Q238 38 256 48L374 116Z") },
    { key: "inner", d: both("M272 150L264 92L322 124Z") },
    { key: "head", d: "M400 92C510 92 570 156 570 232C570 318 492 366 400 366C308 366 230 318 230 232C230 156 290 92 400 92Z",
      details: "M374 298Q387 314 400 298Q413 314 426 298M268 262L190 248M268 290L192 302M532 262L610 248M532 290L608 302M400 100V140M364 106L370 138M436 106L430 138" },
    { key: "bow", d: "M520 96C490 40 436 40 428 74C424 116 466 134 520 96ZM520 96C550 40 604 40 612 74C616 116 574 134 520 96Z" },
    { key: "knot", d: ell(520, 94, 20, 22) },
  ],
  eyes: [334, 466, 226],
  nose: "M386 272h28l-14 15z",
}

const UNICORN: Sheet = {
  label: "Ausmalbild: Einhorn vor einem Regenbogen",
  areas: [
    { key: "sky", d: SKY },
    { key: "stars", d: star(70, 90, 40) + star(730, 90, 40) + star(180, 44, 24) + star(620, 44, 24) },
    { key: "bow1", d: "M40 540A360 380 0 0 1 760 540Z" },
    { key: "bow2", d: "M90 540A310 328 0 0 1 710 540Z" },
    { key: "bow3", d: "M140 540A260 276 0 0 1 660 540Z" },
    { key: "bow4", d: "M190 540A210 224 0 0 1 610 540Z" },
    { key: "hill", d: "M-10 530Q400 460 810 530V650H-10Z" },
    { key: "mane", d: both("M300 190C200 200 184 300 224 350C180 400 204 492 270 500C314 470 330 300 336 220Z") },
    { key: "body", d: "M400 410C480 410 520 500 520 612H280C280 500 320 410 400 410Z" },
    { key: "ears", d: both("M296 206L262 112Q262 94 280 102L352 160Z") },
    { key: "head", d: "M400 160C494 160 536 220 528 300C520 384 470 440 400 440C330 440 280 384 272 300C264 220 306 160 400 160Z" },
    { key: "muzzle", d: "M400 336C462 336 494 364 488 398C478 434 440 448 400 448C360 448 322 434 312 398C306 364 338 336 400 336Z", details: "M368 370V380M432 370V380M368 408Q400 430 432 408" },
    { key: "forelock", d: "M400 146C344 154 322 210 346 246C378 240 396 206 400 184C404 206 422 240 454 246C478 210 456 154 400 146Z" },
    { key: "horn", d: "M370 164L400 22L430 164Q400 180 370 164Z", details: "M380 122L424 136M387 84L417 96" },
  ],
  eyes: [328, 472, 298],
}

const MERMAID: Sheet = {
  label: "Ausmalbild: Meermädchen",
  areas: [
    { key: "water", d: SKY },
    { key: "bubbles", d: ell(640, 130, 34) + ell(706, 214, 24) + ell(628, 232, 16) + ell(80, 70, 22) },
    { key: "sand", d: "M-10 570Q200 520 420 574T810 556V650H-10Z" },
    { key: "weed", d: "M60 610C20 530 104 480 60 400C50 356 88 338 100 384C130 466 84 510 132 610Z" },
    { key: "fishtail", d: "M206 190L256 150V230Z" },
    { key: "fish", d: ell(154, 190, 64, 42), details: "M170 158Q190 190 170 222M118 180V182" },
    { key: "hair", d: "M400 58C506 58 546 140 534 236C566 300 552 384 506 408H294C248 384 234 300 266 236C254 140 294 58 400 58Z" },
    { key: "fin", d: "M612 548C600 490 646 444 712 446C706 484 694 506 672 524C706 534 730 566 728 604C678 612 630 594 612 548Z" },
    { key: "tail", d: "M336 368H464C478 450 446 504 506 540C546 560 586 548 610 520L640 562C590 628 500 634 436 600C362 560 336 470 336 368Z", details: "M356 424Q374 446 392 424Q410 446 428 424M372 476Q390 498 408 476Q426 498 444 476M412 530Q430 552 448 530Q466 552 484 536" },
    { key: "arms", d: both("M352 286C296 306 262 356 254 412Q270 430 288 414C304 372 330 350 362 340Z") },
    { key: "body", d: "M350 268H450L466 382H334Z" },
    { key: "shells", d: both("M348 322Q350 288 398 304Q402 346 372 348Q350 344 348 322Z") },
    { key: "head", d: ell(400, 196, 100, 94), details: "M374 236Q400 260 426 236" },
    { key: "fringe", d: FRINGE },
    { key: "star", d: star(486, 100, 42) },
  ],
  eyes: [358, 442, 206],
}

const POPSTAR: Sheet = {
  label: "Ausmalbild: Sängerin auf der Bühne",
  areas: [
    { key: "back", d: SKY },
    { key: "lights", d: both("M40 0L170 0L330 560L60 560Z") },
    { key: "stage", d: "M-10 540H810V650H-10Z" },
    { key: "stars", d: star(300, 60, 34) + star(620, 380, 34) + star(150, 440, 34) },
    { key: "notes", d: `${ell(640, 214, 26, 20)}${ell(720, 198, 26, 20)}M656 206V112L746 92V192H734V124L668 140V206Z` },
    { key: "tails", d: both("M320 120C240 70 170 130 192 214C204 270 190 320 158 356C236 376 306 330 304 240Z") },
    { key: "legs", d: both("M346 470L392 470L392 580L346 580Z") },
    { key: "boots", d: both("M340 550L394 550L394 616L306 616Q304 582 340 578Z") },
    { key: "skirt", d: "M340 396H460L520 500Q400 534 280 500Z", details: "M372 410L350 506M428 410L450 506M400 410V512" },
    { key: "arms", d: "M350 286C300 310 272 366 276 424Q292 440 310 426C314 384 330 360 360 350ZM446 286C486 296 508 290 516 262L556 274C548 330 500 352 446 344Z" },
    { key: "shirt", d: "M346 274H454L464 404H336Z" },
    { key: "heart", d: heart(400, 344, 4) },
    { key: "head", d: ell(400, 196, 100, 94) },
    { key: "mouth", d: "M368 230H432Q428 270 400 270Q372 270 368 230Z" },
    { key: "fringe", d: FRINGE },
    { key: "handle", d: "M516 232L550 226L560 318H528Z" },
    { key: "mic", d: ell(530, 206, 34) },
  ],
  eyes: [358, 442, 200],
}

const DRAGON: Sheet = {
  label: "Ausmalbild: Drachenbaby Funki",
  areas: [
    { key: "sky", d: SKY },
    { key: "moon", d: "M120 50A74 74 0 1 0 190 170A84 84 0 0 1 120 50Z" },
    { key: "stars", d: star(640, 90, 34) + star(730, 180, 24) },
    { key: "hill", d: "M-10 540Q400 470 810 540V650H-10Z" },
    { key: "wings", d: both("M310 350C230 230 120 220 50 280C104 300 112 340 112 384C154 362 184 384 192 424C234 398 270 408 300 440Z") },
    { key: "tail", d: "M490 580C620 610 700 550 704 470L668 474L714 390L762 462L734 466C736 590 620 660 490 610Z" },
    { key: "body", d: "M400 330C504 330 542 450 530 590C480 620 320 620 270 590C258 450 296 330 400 330Z" },
    { key: "belly", d: "M400 376C464 376 480 470 474 578C440 594 360 594 326 578C320 470 336 376 400 376Z", details: "M332 440H468M326 490H474M326 540H474" },
    { key: "feet", d: pair(322, 596, 60, 32) },
    { key: "horns", d: both("M296 150L262 40Q330 46 356 120Z") },
    { key: "head", d: "M400 92C504 92 566 150 566 226C566 312 494 356 400 356C306 356 234 312 234 226C234 150 296 92 400 92Z" },
    { key: "spikes", d: "M356 104L366 44L394 82L400 30L406 82L434 44L444 104Q400 86 356 104Z" },
    { key: "snout", d: ell(400, 296, 96, 50), details: "M372 280V288M428 280V288M362 310Q400 334 438 310" },
  ],
  eyes: [326, 474, 210, 1.2],
}

const BUTTERFLY: Sheet = {
  label: "Ausmalbild: Schmetterling über Blumen",
  areas: [
    { key: "sky", d: SKY, number: [4, 400, 56] },
    { key: "meadow", d: "M-10 530Q400 470 810 530V650H-10Z", number: [3, 400, 590] },
    { key: "upper", d: both("M392 300C366 150 236 46 128 76C50 104 70 262 164 316C250 352 344 346 392 324Z"), number: [5, 286, 260] },
    { key: "upperspots", d: pair(194, 180, 62, 50), number: [2, 194, 180] },
    { key: "lower", d: both("M392 330C322 336 204 346 184 432C174 516 268 546 322 504C364 466 386 400 392 360Z"), number: [6, 338, 398] },
    { key: "lowerspots", d: pair(266, 440, 46, 40), number: [1, 266, 440] },
    { key: "body", d: "M400 220C430 220 434 300 428 420C424 474 412 496 400 496C388 496 376 474 372 420C366 300 370 220 400 220Z", details: "M374 390H426M378 440H422", number: [7, 400, 330, true] },
    { key: "head", d: ell(400, 186, 66, 60), details: "M372 132C360 96 336 84 312 92M428 132C440 96 464 84 488 92M380 206Q400 224 420 206", number: [7, 400, 150, true] },
    { key: "flowers", d: flower(100, 530, 112) + flower(700, 530, 112), number: [0, 100, 481, true] },
    { key: "middles", d: pair(100, 530, 29), number: [2, 100, 530, true] },
  ],
  eyes: [376, 424, 180, 0.7],
}

const SEAL: Sheet = {
  label: "Ausmalbild: Robbe mit Ball",
  areas: [
    { key: "sky", d: SKY },
    { key: "sun", d: ell(110, 110, 62) },
    { key: "berg", d: "M500 470L600 220L664 320L714 250L810 470Z", details: "M560 320L600 350L636 310" },
    { key: "sea", d: "M-10 440Q60 410 130 440T270 440T410 440T550 440T690 440T830 440V650H-10Z" },
    { key: "floe", d: "M70 560Q380 490 740 560L690 626H130Z" },
    { key: "fin", d: "M560 520C620 450 700 440 744 470C716 492 714 516 736 546C680 580 610 580 550 556Z" },
    { key: "body", d: "M224 560C204 430 280 340 370 340C500 340 612 440 612 530C612 574 570 588 480 588H270C240 588 228 580 224 560Z" },
    { key: "belly", d: "M262 584C250 480 290 400 350 400C410 400 440 490 430 586Z" },
    { key: "flippers", d: "M250 480C196 510 160 560 176 596C226 604 278 574 296 530ZM430 490C480 510 522 562 506 598C456 606 404 576 390 532Z" },
    { key: "head", d: ell(340, 262, 146, 128), details: "M312 300Q326 316 340 300Q354 316 368 300M250 284L176 270M250 308L178 320M430 284L504 270M430 308L502 320" },
    { key: "ball", d: ell(340, 78, 60) },
    { key: "stripe", d: "M340 18C310 50 310 106 340 138C370 106 370 50 340 18Z" },
  ],
  eyes: [276, 404, 248, 1.1],
  nose: "M324 272h32l-16 17z",
}

const MILA: Sheet = {
  label: "Ausmalbild: Prinzessin Mila",
  areas: [
    { key: "sky", d: SKY },
    { key: "hearts", d: heart(240, 90, 4) + heart(560, 90, 4) },
    { key: "towers", d: both("M60 530L60 250L170 250L170 530Z"), details: "M98 370V340Q115 316 132 340V370ZM668 370V340Q685 316 702 340V370Z" },
    { key: "roofs", d: both("M40 254L115 120L190 254Z") },
    { key: "hill", d: "M-10 520Q400 450 810 520V650H-10Z" },
    { key: "hair", d: "M400 66C510 66 548 150 536 250C552 320 540 380 512 404H288C260 380 248 320 264 250C252 150 290 66 400 66Z" },
    { key: "dress", d: "M326 420H474L610 600Q400 650 190 600Z", details: "M352 440L300 616M448 440L500 616M400 440V626" },
    { key: "arms", d: both("M350 300C292 330 252 390 246 456Q262 474 282 458C300 410 330 384 362 374Z") },
    { key: "top", d: "M346 280H454L472 410H328Z" },
    { key: "belt", d: "M326 402H474L482 434H318Z" },
    { key: "head", d: ell(400, 206, 102, 94), details: "M374 246Q400 270 426 246" },
    { key: "fringe", d: FRINGE.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${Number(y) + 8}`) },
    { key: "crown", d: "M334 114L322 34L366 72L400 20L434 72L478 34L466 114Q400 92 334 114Z" },
    { key: "gem", d: ell(400, 78, 13) },
  ],
  eyes: [356, 444, 214],
}

export const SHEETS: { name: string; sheet: Sheet; byNumbers?: boolean }[] = [
  { name: "Küken", sheet: CHICK },
  { name: "Hasenprinzessin", sheet: PRINCESS },
  { name: "Hasenprinzessin nach Zahlen", sheet: PRINCESS, byNumbers: true },
  { name: "Kätzchen", sheet: KITTEN },
  { name: "Einhorn", sheet: UNICORN },
  { name: "Meermädchen", sheet: MERMAID },
  { name: "Popstar", sheet: POPSTAR },
  { name: "Drache Funki", sheet: DRAGON },
  { name: "Schmetterling", sheet: BUTTERFLY },
  { name: "Robbe", sheet: SEAL },
  { name: "Prinzessin Mila", sheet: MILA },
  { name: "Schmetterling nach Zahlen", sheet: BUTTERFLY, byNumbers: true },
]
