// src/app/kids/paintSheetsBig.ts
// "Große Bilder": large motifs that fill the sheet, with about 30 areas each. Same rules as in
// paintSheets.ts; what belongs together (both wings, all windows) is one area.

import { SKY, both, commands, ell, fan, flower, heart, leaf, on, pair, petal, round, scales, star, type Sheet } from "./paintShapes"

// ── Peacock ──
const back = fan(9, 1.62)
const front = fan(8, 1.34)
const PEACOCK: Sheet = {
  label: "Ausmalbild: Pfau",
  fine: true,
  areas: [
    { key: "sky", d: SKY },
    { key: "sun", d: ell(74, 74, 48) },
    { key: "cloud", d: "M640 70a24 24 0 0 1 20-40 34 34 0 0 1 62-6 28 28 0 0 1 30 46z" },
    { key: "hill", d: "M-10 540Q400 470 810 540V650H-10Z" },
    ...back.map((t, i) => ({ key: `b${i}`, d: petal(400, 410, t, 60, 385, 62) })),
    { key: "be1", d: back.filter((_, i) => i % 2 === 0).map((t) => ell(...on(400, 410, t, 300), 36)).join("") },
    { key: "be2", d: back.filter((_, i) => i % 2).map((t) => ell(...on(400, 410, t, 300), 36)).join("") },
    { key: "bd", d: back.map((t) => ell(...on(400, 410, t, 293), 16)).join("") },
    ...[0, 1, 2, 3].map((i) => ({ key: `f${i}`, d: petal(400, 420, front[i], 40, 250, 46) + petal(400, 420, front[7 - i], 40, 250, 46) })),
    { key: "fe", d: front.filter((_, i) => i < 3 || i > 4).map((t) => heart(on(400, 420, t, 192)[0], on(400, 420, t, 192)[1] - 2, 2.6)).join("") },
    { key: "body", d: "M400 300C452 300 500 400 500 480C500 560 460 606 400 606C340 606 300 560 300 480C300 400 348 300 400 300Z" },
    { key: "s1", d: scales(326, 474, 452, 20, 4, 410) },
    { key: "s2", d: scales(312, 488, 496, 20, 5, 470) },
    { key: "s3", d: scales(320, 480, 540, 20, 4, 514) },
    { key: "wings", d: both("M330 400C286 410 262 470 276 548C310 548 344 510 350 450Z"), details: "M296 470Q318 480 334 470M290 504Q310 514 326 502M504 470Q482 480 466 470M510 504Q490 514 474 502" },
    { key: "feet", d: both("M352 598L330 634H384L376 600Z") },
    { key: "crest", d: [-0.62, -0.31, 0, 0.31, 0.62].map((t) => ell(...on(400, 290, t, 142), 15)).join(""), details: [-0.62, -0.31, 0, 0.31, 0.62].map((t) => `M${on(400, 290, t, 70).join(" ")}L${on(400, 290, t, 127).join(" ")}`).join("") },
    { key: "head", d: ell(400, 292, 82, 76) },
    { key: "cheeks", d: pair(344, 318, 18, 14) },
    { key: "beak", d: "M376 312Q400 298 424 312Q418 346 400 352Q382 346 376 312Z", details: "M378 322Q400 332 422 322" },
    { key: "fl", d: flower(90, 578, 78) + flower(710, 578, 78) },
    { key: "flm", d: pair(90, 578, 20) },
    { key: "fl2", d: flower(196, 604, 56) + flower(604, 604, 56) },
    { key: "fl2m", d: pair(196, 604, 14) },
  ],
  eyes: [[366, 434, 280, 0.95]],
}

// ── Castle ──
const win = (x: number, y: number, w: number, h: number) => `M${x - w} ${y + h}V${y}A${w} ${w} 0 0 1 ${x + w} ${y}V${y + h}Z`
const CASTLE: Sheet = {
  label: "Ausmalbild: Schloss",
  fine: true,
  areas: [
    { key: "sky", d: SKY },
    { key: "r1", d: "M-20 470A420 420 0 0 1 820 470Z" },
    { key: "r2", d: "M26 470A374 374 0 0 1 774 470Z" },
    { key: "r3", d: "M72 470A328 328 0 0 1 728 470Z" },
    { key: "r4", d: "M118 470A282 282 0 0 1 682 470Z" },
    { key: "clouds", d: "M16 128a26 26 0 0 1 14-44 36 36 0 0 1 66-10 30 30 0 0 1 36 54z" + "M784 128a26 26 0 0 0-14-44 36 36 0 0 0-66-10 30 30 0 0 0-36 54z" },
    { key: "hills", d: "M-10 450Q120 380 260 440T560 436T810 450V650H-10Z" },
    { key: "ot", d: both("M96 480V270H196V480Z"), details: "M112 400h24M150 424h28M116 452h22M156 380h22M688 400h-24M650 424h-28M684 452h-22M644 380h-22" },
    { key: "or", d: both("M80 274L146 150L212 274Z") },
    { key: "ow", d: win(146, 316, 18, 36) + win(654, 316, 18, 36) },
    { key: "of", d: both("M146 108L190 122L146 138Z"), details: "M146 104V152M654 104V152" },
    { key: "wall", d: "M190 500V370H220V392H250V370H280V392H310V370H490V392H520V370H550V392H580V370H610V500Z", details: "M214 430h30M260 452h32M216 474h26M586 430h-30M540 452h-32M584 474h-26" },
    { key: "it", d: both("M238 400V220H322V400Z"), details: "M252 340h22M286 362h24M548 340h-22M514 362h-24" },
    { key: "ir", d: both("M222 224L280 96L338 224Z") },
    { key: "irb", d: both("M244 176L257 148H303L316 176Z") },
    { key: "iw", d: win(280, 262, 16, 32) + win(520, 262, 16, 32) },
    { key: "if", d: both("M280 54L326 68L280 84Z"), details: "M280 50V98M520 50V98" },
    { key: "keep", d: "M322 500V190H344V210H366V190H388V210H412V190H434V210H456V190H478V500Z" },
    { key: "mr", d: "M340 190L400 40L460 190Q400 206 340 190Z" },
    { key: "mrb", d: "M364 130L379 92H421L436 130Q400 142 364 130Z" },
    { key: "hw", d: heart(400, 262, 4.6) },
    { key: "bal", d: "M346 342H454V366H346Z", details: "M364 342V366M382 342V366M400 342V366M418 342V366M436 342V366" },
    { key: "door", d: win(400, 428, 42, 72) },
    { key: "doori", d: win(400, 436, 27, 64), details: "M400 410V500M410 462v2" },
    { key: "meadow", d: "M-10 496H810V650H-10Z" },
    { key: "moat", d: "M-10 540Q100 524 200 540T400 540T600 540T810 540V606Q700 590 600 606T400 606T200 606T-10 606Z", details: "M60 572q20-12 40 0t40 0M220 574q16-10 32 0t32 0M520 574q16-10 32 0t32 0M660 572q20-12 40 0t40 0" },
    { key: "path", d: "M364 500H436L478 650H322Z" },
    { key: "planks", d: "M352 540H448L462 604H338Z", details: "M376 540L366 604M400 540V604M424 540L434 604" },
    { key: "bush", d: both("M40 524a30 30 0 0 1 20-52 40 40 0 0 1 72-4 32 32 0 0 1 32 56z") },
    { key: "bf", d: [[78, 500], [112, 484], [136, 510]].map(([x, y]) => ell(x, y, 13) + ell(800 - x, y, 13)).join("") },
    { key: "fl", d: flower(240, 626, 44) + flower(560, 626, 44) + flower(110, 628, 40) + flower(690, 628, 40) },
    { key: "flm", d: pair(240, 626, 11) + pair(110, 628, 10) },
  ],
  eyes: [],
}

// ── Owl ──
const OWL: Sheet = {
  label: "Ausmalbild: Eule",
  fine: true,
  areas: [
    { key: "sky", d: SKY },
    { key: "moon", d: ell(660, 120, 82), details: "M624 96a14 14 0 1 0 .1 0M686 150a10 10 0 1 0 .1 0M684 84a8 8 0 1 0 .1 0" },
    { key: "st1", d: star(90, 90, 36) + star(196, 190, 22) },
    { key: "st2", d: star(180, 62, 22) + star(720, 290, 26) + star(70, 250, 20) },
    { key: "branch", d: "M-10 556Q200 530 400 556T810 540V600Q600 590 400 606T-10 606Z", details: "M40 580q40-8 80 0M180 574q30-8 60 0M600 572q40-8 80 0" },
    { key: "lv1", d: leaf(70, 552, 0.5, 90, 24) + leaf(730, 546, -0.5, 90, 24) },
    { key: "lv2", d: leaf(70, 556, -0.5, 74, 20) + leaf(730, 548, 0.5, 74, 20) },
    { key: "lv3", d: leaf(140, 592, 2.5, 60, 18) + leaf(660, 588, -2.5, 60, 18) },
    { key: "tail", d: both("M360 540L330 632Q356 640 378 626L400 560Z") + "M374 560L380 634H420L426 560Z" },
    { key: "body", d: "M400 190C520 190 570 300 560 420C552 520 490 580 400 580C310 580 248 520 240 420C230 300 280 190 400 190Z" },
    { key: "b1", d: scales(306, 494, 392, 24, 5, 350) },
    { key: "b2", d: scales(300, 500, 436, 24, 5, 412) },
    { key: "b3", d: scales(310, 490, 480, 24, 4, 456) },
    { key: "b4", d: scales(330, 470, 522, 24, 3, 500) },
    { key: "w1", d: both("M262 300C204 340 182 440 214 544C272 540 318 470 314 390C308 340 290 310 262 300Z") },
    { key: "w2", d: both("M250 380C216 420 206 480 220 530C262 520 290 470 288 420Z") },
    { key: "w3", d: both("M246 448C226 470 220 500 226 522C248 514 264 490 264 464Z") },
    { key: "wt", d: both("M268 314C246 330 232 352 226 376C254 384 286 372 300 346C292 328 282 318 268 314Z") },
    { key: "feet", d: both("M322 560C306 560 302 590 318 592C322 604 338 604 342 592C346 604 362 604 364 590C376 580 366 560 352 560Z") },
    { key: "tufts", d: both("M268 196C244 150 236 110 246 74C292 84 332 106 352 136Z") },
    { key: "head", d: "M400 108C500 108 566 160 566 240C566 318 496 362 400 362C304 362 234 318 234 240C234 160 300 108 400 108Z" },
    { key: "disc", d: pair(324, 240, 80, 82) },
    { key: "iris", d: pair(324, 240, 54, 56) },
    { key: "beak", d: "M400 256C422 262 428 284 400 322C372 284 378 262 400 256Z", details: "M386 284Q400 292 414 284" },
    { key: "wl", d: leaf(350, 98, -0.5, 44, 14) + leaf(450, 98, 0.5, 44, 14) },
    { key: "wf1", d: flower(400, 100, 68) },
    { key: "wf2", d: flower(326, 116, 54) + flower(474, 116, 54) },
    { key: "wf3", d: flower(264, 148, 42) + flower(536, 148, 42) },
    { key: "wm", d: ell(400, 100, 17) + pair(326, 116, 13) + pair(264, 148, 10) },
  ],
  eyes: [[324, 476, 240, 1.75]],
}

// ── Horse ──
const HORSE: Sheet = {
  label: "Ausmalbild: Pferd",
  fine: true,
  areas: [
    { key: "sky", d: SKY },
    { key: "sun", d: ell(90, 90, 54), details: fan(12, 2.88).map((t) => `M${on(90, 90, t, 66).join(" ")}L${on(90, 90, t, 84).join(" ")}`).join("") },
    { key: "cloud", d: "M620 110a28 28 0 0 1 20-48 38 38 0 0 1 70-8 32 32 0 0 1 36 56z" },
    { key: "hill", d: "M-10 400Q200 320 420 390T810 370V650H-10Z" },
    { key: "fence", d: both("M40 380L60 356L80 380V610H40ZM140 380L160 356L180 380V610H140Z") + "M-10 420H220V452H-10ZM-10 520H220V552H-10ZM580 420H810V452H580ZM580 520H810V552H580Z" },
    { key: "grass", d: "M-10 590Q400 560 810 590V650H-10Z" },
    { key: "neck", d: "M270 330C250 440 224 540 210 650H590C576 540 550 440 530 330Z" },
    { key: "m1", d: both("M306 110C226 130 190 210 214 290C240 270 290 230 320 190Z") },
    { key: "m2", d: both("M268 200C196 240 170 330 200 410C236 390 280 330 300 270Z") },
    { key: "m3", d: both("M262 310C196 350 176 440 206 520C246 490 284 430 294 360Z") },
    { key: "m4", d: both("M262 420C204 460 190 540 214 620C252 590 280 530 284 460Z") },
    { key: "ears", d: both("M296 170C252 120 244 52 264 8C314 36 346 86 352 140Z") },
    { key: "eari", d: both("M300 142C272 106 268 66 274 40C304 62 324 96 328 130Z") },
    { key: "face", d: "M400 104C478 104 516 150 514 226C512 300 480 370 472 440C466 500 448 540 400 540C352 540 334 500 328 440C320 370 288 300 286 226C284 150 322 104 400 104Z" },
    { key: "blaze", d: "M400 236C424 256 430 300 426 360C424 400 414 420 400 420C386 420 376 400 374 360C370 300 376 236 400 210Z" },
    { key: "muzzle", d: "M400 446C446 446 476 462 480 506C484 556 448 586 400 586C352 586 316 556 320 506C324 462 354 446 400 446Z", details: "M368 548Q400 570 432 548" },
    { key: "nost", d: both("M350 490C362 480 378 492 372 510C366 526 350 524 346 512C344 504 344 496 350 490Z") },
    { key: "cheek", d: pair(330, 340, 20, 16) },
    { key: "strap", d: "M316 392Q400 424 484 392L478 424Q400 456 322 424Z" },
    { key: "rings", d: pair(320, 408, 19) },
    { key: "fore", d: "M400 130C356 150 334 196 348 250C372 238 390 214 396 184C396 220 404 256 420 276C440 246 444 180 400 130Z" },
    { key: "wl", d: leaf(306, 160, -1.7, 52, 16) + leaf(494, 160, 1.7, 52, 16) + leaf(362, 124, -0.35, 46, 14) + leaf(438, 124, 0.35, 46, 14) },
    { key: "wf1", d: flower(400, 142, 72) },
    { key: "wf2", d: flower(326, 148, 58) + flower(474, 148, 58) },
    { key: "wm", d: ell(400, 142, 18) + pair(326, 148, 14) },
    { key: "bow", d: both("M400 606C360 570 300 566 290 598C284 636 350 646 400 606Z") },
    { key: "knot", d: ell(400, 606, 22, 20) },
    { key: "fl", d: flower(70, 606, 60) + flower(730, 606, 60) + flower(160, 622, 46) + flower(640, 622, 46) },
    { key: "flm", d: pair(70, 606, 15) + pair(160, 622, 11) },
  ],
  eyes: [[330, 470, 274, 1.25]],
}

// ── Under the sea ──
/** The shell is symmetric around x = 460 */
const shell = (d: string) => d + commands(d).map(({ c, p }) => c + p.map((v, i) => (i % 2 ? v : 920 - v)).join(" ")).join("")
const fish = (x: number, y: number, s: number) =>
  `M${x - 40 * s} ${y}C${x - 20 * s} ${y - 34 * s} ${x + 20 * s} ${y - 30 * s} ${x + 36 * s} ${y - 4 * s}L${x + 62 * s} ${y - 26 * s}V${y + 26 * s}L${x + 36 * s} ${y + 4 * s}C${x + 20 * s} ${y + 30 * s} ${x - 20 * s} ${y + 34 * s} ${x - 40 * s} ${y}Z`
const weed = (x: number, top: number, w: number) =>
  `M${x - w} 630C${x - w - 26} 560 ${x + w} 520 ${x - w + 4} ${top + 90}Q${x - w - 8} ${top + 40} ${x} ${top}Q${x + w + 14} ${top + 50} ${x + w - 2} ${top + 96}C${x + w + 34} 530 ${x} 566 ${x + w} 630Z`
const TURTLE: Sheet = {
  label: "Ausmalbild: Schildkröte im Meer",
  fine: true,
  areas: [
    { key: "sky", d: SKY },
    { key: "ray1", d: "M60 0H190L70 640H-60Z" },
    { key: "ray2", d: "M320 0H430L380 640H230Z" },
    { key: "ray3", d: "M560 0H700L740 640H560Z" },
    { key: "weed1", d: weed(54, 330, 20) + weed(756, 300, 22) },
    { key: "weed2", d: weed(700, 420, 18) + weed(104, 450, 17) },
    { key: "fish1", d: fish(150, 110, 1.3), details: "M128 84Q144 110 128 136M164 92Q174 110 164 128" },
    { key: "fish2", d: fish(640, 90, 1) + fish(728, 176, 0.9), details: "M626 72Q636 90 626 108M716 160Q724 176 716 192" },
    { key: "bubbles", d: ell(60, 214, 18) + ell(96, 180, 11) + ell(42, 168, 9) + ell(300, 70, 20) + ell(338, 36, 12) + ell(772, 60, 14) },
    { key: "back", d: "M600 440C650 470 690 530 752 548C764 500 738 440 690 412ZM700 388L766 380Q752 420 706 430Z" },
    { key: "far", d: "M300 430C250 452 190 470 116 530C170 548 260 536 330 490Z" },
    { key: "belly", d: "M240 420Q460 480 690 420Q650 512 460 516Q290 512 240 420Z" },
    { key: "neck", d: "M170 350L246 352L262 450Q206 440 160 394Z" },
    { key: "shell", d: "M222 408C236 256 340 166 460 166C590 166 686 256 698 408Q460 460 222 408Z" },
    { key: "p1", d: "M396 232L460 206L524 232L536 320L460 356L384 320Z" },
    { key: "p2", d: shell("M288 304L376 246L366 328L300 372L254 352Z") },
    { key: "p3", d: shell("M312 388L376 346L448 378L446 420Q376 416 312 402Z") },
    { key: "p4", d: shell("M322 242Q364 206 424 194L386 222L304 274Z") },
    { key: "stars", d: star(460, 284, 40) },
    { key: "rim", d: "M214 390Q460 446 706 390Q728 412 708 436Q460 494 212 436Q192 412 214 390Z", details: "M268 406L264 446M330 417L327 458M394 424L392 466M460 426V468M526 424L528 466M590 417L593 458M652 406L656 446" },
    { key: "head", d: "M152 232C214 232 246 272 244 316C242 366 204 396 150 396C92 396 56 362 58 312C60 264 96 232 152 232Z", details: "M116 352Q146 380 178 352" },
    { key: "cheeks", d: ell(82, 340, 16, 13) + ell(214, 340, 16, 13) },
    { key: "spots", d: ell(150, 250, 14, 10) + ell(118, 262, 9, 7) + ell(184, 262, 9, 7) },
    { key: "flip", d: "M322 440C300 480 236 520 196 596C268 606 372 590 424 524C440 498 436 468 420 452Z" },
    { key: "fspots", d: ell(346, 490, 20, 15) + ell(296, 532, 16, 12) + ell(360, 540, 15, 12) + ell(258, 568, 12, 9) },
    { key: "sand", d: "M-10 606Q120 576 260 602T540 598T810 590V650H-10Z" },
    { key: "coral", d: "M584 628C588 606 580 596 564 588C540 578 530 556 534 530C546 518 560 528 560 544C562 556 570 562 578 564C584 540 572 522 576 494C588 478 604 486 606 504C606 524 604 540 608 556C622 548 626 536 628 520C636 504 656 508 656 526C656 556 642 580 626 592C616 602 618 614 620 628Z" },
    { key: "starfish", d: star(470, 594, 36) },
    { key: "clam", d: "M100 626C76 580 110 558 142 558C174 558 208 580 184 626Z", details: "M142 562V622M122 568L128 620M162 568L156 620" },
  ],
  eyes: [[112, 186, 312, 1.35], [124, 124, 102, 0.5], [620, 620, 84, 0.45], [710, 710, 171, 0.4]],
}

// ── Ball gown ──
/** A layer of the skirt: half width at the top and at the bottom, n scallops */
const layer = (w1: number, y1: number, w2: number, y2: number, n: number) =>
  `M${400 - w1} ${y1}H${400 + w1}L${400 + w2} ${y2}${Array.from({ length: n }, (_, i) => `A${w2 / n} ${(w2 / n) * 0.7} 0 0 1 ${round(400 + w2 - (2 * w2 * (i + 1)) / n)} ${y2}`).join("")}Z`
const ribbon = (x: number, y: number, s: number) => {
  const wing = (k: number) => `M${x} ${y}C${x - k * 14 * s} ${y - 22 * s} ${x - k * 44 * s} ${y - 20 * s} ${x - k * 42 * s} ${y}C${x - k * 44 * s} ${y + 20 * s} ${x - k * 14 * s} ${y + 22 * s} ${x} ${y}Z`
  return wing(1) + wing(-1)
}
const GOWN: Sheet = {
  label: "Ausmalbild: Prinzessin im Ballkleid",
  fine: true,
  areas: [
    { key: "wall", d: SKY },
    { key: "frame", d: "M224 480V206A176 176 0 0 1 576 206V480Z" },
    { key: "night", d: "M244 480V206A156 156 0 0 1 556 206V480Z" },
    { key: "nstars", d: star(276, 190, 20) + star(300, 108, 16) + star(270, 286, 16) + star(530, 286, 16) + star(526, 196, 18) },
    { key: "floor", d: "M-10 480H810V650H-10Z", details: "M-10 540H810M100 480L40 640M700 480L760 640" },
    { key: "curtain", d: both("M-10 30H206C214 150 170 250 84 318C120 400 130 500 120 596H-10Z"), details: "M44 36C50 140 40 240 20 300M112 36C116 150 90 240 54 304M30 340C52 420 56 500 50 590M760 36C750 140 760 240 780 300M688 36C684 150 710 240 746 304M770 340C748 420 744 500 750 590" },
    { key: "tie", d: both("M-10 296L84 300Q96 318 84 334L-10 340Z") },
    { key: "pelmet", d: `M-10 -10H810V34${Array.from({ length: 8 }, (_, i) => `A51.250 34 0 0 1 ${810 - 102.5 * (i + 1)} 34`).join("")}Z` },
    { key: "bun", d: ell(400, 62, 52, 42) },
    { key: "hair", d: "M400 74C490 74 516 146 504 206C510 246 496 274 470 286H330C304 274 290 246 296 206C284 146 310 74 400 74Z" },
    { key: "s5", d: layer(200, 520, 286, 604, 9) },
    { key: "s4", d: layer(160, 470, 246, 546, 8) },
    { key: "s3", d: layer(110, 430, 200, 490, 6) },
    { key: "s2", d: layer(56, 384, 146, 438, 5) },
    { key: "bows", d: ribbon(310, 496, 0.85) + ribbon(490, 496, 0.85) + ribbon(400, 560, 1) },
    { key: "knots", d: ell(310, 496, 9) + ell(490, 496, 9) + ell(400, 560, 11) },
    { key: "roses", d: flower(242, 556, 36) + flower(558, 556, 36) + flower(338, 440, 32) + flower(462, 440, 32) },
    { key: "skin", d: both("M312 300C272 336 260 388 292 424L316 410C300 384 308 352 340 326Z") + "M378 226H422V276H378Z" },
    { key: "gloves", d: both("M276 346C262 378 268 408 290 430C304 440 326 428 322 412C306 394 302 376 308 356Z") },
    { key: "top", d: "M342 284Q366 262 384 264Q400 290 416 264Q434 262 458 284L444 356L456 392H344L356 356Z", details: "M372 300L380 384M428 300L420 384" },
    { key: "sleeves", d: both("M344 268C312 254 286 274 288 304C296 330 334 336 350 312Z") },
    { key: "sash", d: "M346 372H454L460 396H340Z" },
    { key: "necklace", d: ell(400, 276, 12) + ell(378, 266, 10) + ell(422, 266, 10) },
    { key: "head", d: ell(400, 172, 82, 74), details: "M380 206Q400 224 420 206" },
    { key: "cheeks", d: pair(344, 198, 15, 12) },
    { key: "fringe", d: "M318 170C318 110 366 92 408 94C452 96 486 122 482 170C452 160 424 142 410 118C392 142 356 164 318 170Z" },
    { key: "crown", d: "M344 112L334 54L370 80L400 32L430 80L466 54L456 112Q400 92 344 112Z" },
    { key: "gems", d: ell(400, 78, 11) + ell(366, 94, 7) + ell(434, 94, 7) + pair(312, 232, 9) },
  ],
  eyes: [[366, 434, 180, 0.95]],
}

// ── Birthday cake ──
/** The icing runs down the front of a tier */
const drip = (w: number, y: number, n: number, long = 40) => {
  const step = (2 * w) / n
  return `M${400 - w} ${y + 24}V${y}Q400 ${y - 18} ${400 + w} ${y}V${y + 24}${Array.from({ length: n }, (_, i) => {
    const [x, deep] = [400 + w - step * (i + 1), i % 2 ? long / 2 : long]
    return `V${y + deep}A${step / 2} ${step / 2} 0 0 1 ${round(x)} ${y + deep}`
  }).join("")}Z`
}
const CANDLES = [310, 346, 382, 418, 454, 490]
const balloon = (x: number, y: number, s: number) =>
  `M${x} ${y + 62 * s}C${x - 40 * s} ${y + 40 * s} ${x - 52 * s} ${y - 54 * s} ${x} ${y - 56 * s}C${x + 52 * s} ${y - 54 * s} ${x + 40 * s} ${y + 40 * s} ${x} ${y + 62 * s}L${x + 10 * s} ${y + 76 * s}H${x - 10 * s}Z`
const FLAGS = [[20, 8], [110, 16], [204, 23], [300, 27], [400, 28], [500, 27], [596, 23], [690, 16], [780, 8]]
const CAKE: Sheet = {
  label: "Ausmalbild: Geburtstagstorte",
  fine: true,
  areas: [
    { key: "wall", d: SKY, details: "M-10 2Q400 42 810 2" },
    ...[0, 1, 2].map((k) => ({ key: `flag${k}`, d: FLAGS.filter((_, i) => i % 3 === k).map(([x, y]) => `M${x - 28} ${y - 6}H${x + 28}L${x} ${y + 44}Z`).join("") })),
    { key: "bal1", d: balloon(86, 190, 1.2) + balloon(700, 168, 1.2), details: "M86 282Q70 380 110 480M700 260Q728 380 690 480" },
    { key: "bal2", d: balloon(182, 232, 1) + balloon(752, 300, 0.95), details: "M182 308Q196 400 130 480M752 372Q750 430 700 480" },
    { key: "bal3", d: balloon(44, 342, 0.9) + balloon(626, 264, 0.95), details: "M44 410Q50 450 110 484M626 336Q640 420 690 484" },
    { key: "table", d: "M-10 500H810V650H-10Z" },
    { key: "cloth", d: `M-10 500H810V560${Array.from({ length: 8 }, (_, i) => `A51.250 30 0 0 1 ${810 - 102.5 * (i + 1)} 560`).join("")}Z` },
    { key: "plate", d: "M176 552Q400 528 624 552Q620 582 560 588H240Q180 582 176 552Z" },
    { key: "c3", d: "M212 410H588V552Q400 580 212 552Z" },
    { key: "band", d: "M212 514Q400 538 588 514V540Q400 567 212 540Z" },
    { key: "d3", d: drip(188, 410, 9) },
    { key: "c2", d: "M262 288H538V404Q400 424 262 404Z" },
    { key: "d2", d: drip(138, 290, 7, 26) },
    { key: "cheeks", d: pair(330, 384, 17, 13), details: "M384 384Q400 400 416 384" },
    { key: "c1", d: "M300 188H500V284Q400 300 300 284Z" },
    { key: "wave", d: "M300 250Q325 232 350 250T400 250T450 250T500 250V284Q400 300 300 284Z" },
    { key: "d1", d: drip(100, 190, 5) },
    { key: "can1", d: CANDLES.filter((_, i) => i % 2 === 0).map((x) => `M${x - 9} ${186}V126H${x + 9}V${186}Z`).join(""), details: CANDLES.filter((_, i) => i % 2 === 0).map((x) => `M${x - 9} 150L${x + 9} 138M${x - 9} 172L${x + 9} 160`).join("") },
    { key: "can2", d: CANDLES.filter((_, i) => i % 2).map((x) => `M${x - 9} ${186}V126H${x + 9}V${186}Z`).join(""), details: CANDLES.filter((_, i) => i % 2).map((x) => `M${x - 9} 150L${x + 9} 138M${x - 9} 172L${x + 9} 160`).join("") },
    { key: "flames", d: CANDLES.map((x) => `M${x} 84C${x + 16} 102 ${x + 10} 120 ${x} 120C${x - 10} 120 ${x - 16} 102 ${x} 84Z`).join("") },
    { key: "hearts", d: [250, 325, 400, 475, 550].map((x, i) => heart(x, [491, 497, 499, 497, 491][i], 2)).join("") },
    { key: "fl", d: flower(246, 404, 46) + flower(554, 404, 46) + flower(290, 284, 40) + flower(510, 284, 40) },
    { key: "flm", d: pair(246, 404, 12) + pair(290, 284, 10) },
    { key: "gift1", d: "M34 480H156V600H34Z" },
    { key: "gift2", d: "M640 500H776V606H640Z" },
    { key: "lid1", d: "M24 462H166V494H24Z" },
    { key: "lid2", d: "M630 480H786V512H630Z" },
    { key: "rib", d: "M82 462H108V600H82ZM694 480H722V606H694Z" },
    { key: "bow", d: ribbon(95, 446, 1.1) + ribbon(708, 464, 1.1) },
  ],
  eyes: [[364, 436, 368, 0.9]],
}

// ── Pop concert ──
const beam = (x: number, x1: number, x2: number) => `M${x - 14} 60H${x + 14}L${x2} 500H${x1}Z`
const melody = (x: number, y: number, s: number) => `M${x} ${y}V${y - 60 * s}L${x + 44 * s} ${y - 72 * s}V${y - 10 * s}A${14 * s} ${11 * s} 0 1 1 ${x + 34 * s} ${y - 20 * s}V${y - 50 * s}L${x + 10 * s} ${y - 44 * s}V${y + 2 * s}A${14 * s} ${11 * s} 0 1 1 ${x} ${y - 8 * s}Z`
const CONCERT: Sheet = {
  label: "Ausmalbild: Popkonzert",
  fine: true,
  areas: [
    { key: "wall", d: SKY },
    { key: "be1", d: beam(100, 130, 330) + beam(700, 470, 670) },
    { key: "be2", d: beam(260, 20, 180) + beam(540, 620, 780) },
    { key: "be3", d: beam(400, 280, 520) },
    { key: "bar", d: "M-10 18H810V44H-10Z" },
    { key: "lamps", d: [100, 260, 400, 540, 700].map((x) => `M${x - 18} 34H${x + 18}L${x + 26} 72H${x - 26}Z`).join("") },
    { key: "notes", d: melody(196, 166, 1.15) + melody(560, 166, 1.15) },
    { key: "wst", d: star(54, 150, 26) + star(746, 150, 26) },
    { key: "box", d: both("M-10 250H92V500H-10Z") },
    { key: "cone", d: pair(40, 318, 36) + pair(40, 424, 46) },
    { key: "conem", d: pair(40, 318, 15) + pair(40, 424, 20) },
    { key: "stage", d: "M-10 490H810V650H-10Z" },
    { key: "front", d: "M-10 560H810V650H-10Z" },
    { key: "lights", d: [50, 150, 250, 550, 650, 750].map((x) => star(x, 604, 26)).join("") },
    // Kitten and bunny sing along
    { key: "tail", d: "M128 500C96 496 92 452 112 436C128 436 126 452 120 460C120 474 132 480 146 480Z" },
    { key: "cbody", d: "M192 380C236 380 246 470 244 546H140C138 470 148 380 192 380Z" },
    { key: "bbody", d: "M608 380C652 380 662 470 660 546H556C554 470 564 380 608 380Z" },
    { key: "ctummy", d: star(192, 470, 30) + heart(608, 470, 2.8) },
    { key: "bears", d: "M576 296C546 230 552 178 578 174C604 176 606 240 602 292ZM640 296C670 230 664 178 638 174C612 176 610 240 614 292Z" },
    { key: "bearsi", d: "M582 276C566 234 568 200 578 196C592 202 594 244 592 276ZM634 276C650 234 648 200 638 196C624 202 622 244 624 276Z" },
    { key: "chead", d: "M134 302L128 240L168 268Q192 260 216 268L256 240L250 302C272 350 240 396 192 396C144 396 112 350 134 302Z", details: "M180 354Q186 362 192 354Q198 362 204 354M108 336L134 340M108 360L136 356M276 336L250 340M276 360L248 356" },
    { key: "bhead", d: "M608 264C656 264 680 300 678 334C676 374 648 396 608 396C568 396 540 374 538 334C536 300 560 264 608 264Z", details: "M596 354Q602 362 608 354Q614 362 620 354" },
    { key: "acheeks", d: ell(152, 352, 13, 10) + ell(232, 352, 13, 10) + ell(566, 352, 13, 10) + ell(650, 352, 13, 10) },
    // The singer
    { key: "buns", d: pair(312, 128, 44, 42) },
    { key: "hair", d: "M400 108C500 108 520 180 510 244C530 300 524 372 506 404H294C276 372 270 300 290 244C280 180 300 108 400 108Z" },
    { key: "boots", d: both("M346 500H393V590H320Q318 564 346 558Z") },
    { key: "skirt", d: "M344 440H456L494 520Q400 544 306 520Z", details: "M372 444L352 526M400 444V532M428 444L448 526" },
    { key: "shirt", d: "M356 326H444L454 446H346Z" },
    { key: "jacket", d: both("M366 318C316 326 288 372 278 420Q294 438 314 430L332 398L330 456H362L374 326Z") },
    { key: "neck", d: "M382 290H418V332Q400 344 382 332Z" },
    { key: "belt", d: "M338 438H462L466 458H334Z" },
    { key: "shst", d: star(400, 390, 28) },
    { key: "head", d: ell(400, 220, 86, 80), details: "M382 262Q400 280 418 262" },
    { key: "cheeks", d: pair(342, 250, 15, 12) },
    { key: "fringe", d: "M314 220C310 150 356 130 400 130C444 130 490 150 486 220C474 222 462 214 456 196C446 210 424 212 414 194C402 212 380 212 370 194C362 214 342 218 314 220Z" },
    { key: "mic", d: "M518 428L500 430L470 330L488 322Z" + ell(474, 312, 20) },
    { key: "hand", d: ell(288, 430, 17) + "M494 424C480 410 500 392 516 402C530 412 524 436 508 438Z" },
  ],
  eyes: [[366, 434, 228, 1], [166, 218, 322, 0.8], [582, 634, 322, 0.8]],
  nose: "M184 340H200L192 348ZM600 340H616L608 348Z",
}

/** In the order of the picker, with the name of the picture */
export const SHEETS_BIG: [name: string, sheet: Sheet][] = [
  ["Pfau", PEACOCK],
  ["Schloss", CASTLE],
  ["Eule", OWL],
  ["Pferd", HORSE],
  ["Schildkröte im Meer", TURTLE],
  ["Prinzessin im Ballkleid", GOWN],
  ["Geburtstagstorte", CAKE],
  ["Popkonzert", CONCERT],
]
