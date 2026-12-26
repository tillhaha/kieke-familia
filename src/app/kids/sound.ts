// src/app/kids/sound.ts
// Sound of the kids area via Web Audio: spoken clips (public/kids-audio/*.mp3) and simple notes.
// iOS only allows sound after a tap, so the shell calls unlock() on every pointerdown.
"use client"

let ctx: AudioContext | null = null
let current: AudioBufferSourceNode | null = null
let wanted = 0
let speaking = false
/** An explanation is being given: a touch ends it */
let explaining = false
let touchedAt = 0
let quietSince = 0
/** Announcement that is due / whether one is playing / what a game wanted to say meanwhile */
let notice: string | null = null
let noticing = false
let after: (() => void) | null = null
const clips = new Map<string, Promise<AudioBuffer>>()

export function unlock() {
  if (!ctx) {
    ctx = new AudioContext()
    // iPadOS: play even when the device is set to silent (like a video would)
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) session.type = "playback"
  }
  if (ctx.state !== "running") void ctx.resume().catch(() => {})
  return ctx
}

/** Every touch and movement of the finger comes by here (page.tsx) */
export function touch(down: boolean) {
  touchedAt = quietSince = performance.now()
  if (!down) return
  unlock()
  if (explaining) hush()
}
export const lastTouch = () => touchedAt
/** Milliseconds since something was said or touched */
export const quietFor = () => (speaking || noticing ? 0 : performance.now() - quietSince)

function load(name: string): Promise<AudioBuffer> {
  let clip = clips.get(name)
  if (!clip) {
    const audio = unlock()
    clip = fetch(`/kids-audio/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${name}: ${r.status}`))))
      .then((data) => audio.decodeAudioData(data))
    clip.catch(() => clips.delete(name)) // try again next time
    clips.set(name, clip)
  }
  return clip
}

/** How long a clip takes, in seconds (1 if it can't be loaded in time) */
export function clipLength(name: string): Promise<number> {
  const late = new Promise<number>((go) => setTimeout(() => go(1), 1000))
  return Promise.race([load(name).then((b) => b.duration, () => 1), late])
}

export function preload(names: string[]) {
  names.forEach((n) => void load(n).catch(() => {}))
}

export function hush() {
  wanted++
  speaking = explaining = false
  quietSince = performance.now()
  after = null
  try {
    current?.stop()
  } catch {}
  current = null
}

/** Speaks clips one after the other; a newer call replaces them */
export function say(...names: string[]) {
  hush()
  if (notice && !noticing) playNotice()
  if (noticing) after = () => say(...names)
  else speak(names, wanted)
}

/** Like say(), but the child can cut it short by touching the screen */
export function explain(...names: string[]) {
  say(...names)
  if (noticing) after = () => explain(...names)
  else explaining = true
}

/** For the clock: waits for the sentence being spoken, and games can't talk over it */
export function announce(name: string) {
  notice = name
  if (!speaking && !noticing) playNotice()
}

function playNotice() {
  const name = notice
  if (!name) return
  notice = null
  noticing = true
  const done = () => {
    noticing = false
    quietSince = performance.now()
    if (notice) playNotice()
    else after?.()
  }
  load(name)
    .then((buffer) => {
      const audio = unlock()
      const src = audio.createBufferSource()
      src.buffer = buffer
      src.connect(audio.destination)
      src.onended = done
      src.start()
    })
    .catch(done)
}

function speak([name, ...rest]: string[], mine: number) {
  speaking = !!name
  if (!name) {
    explaining = false
    quietSince = performance.now()
    if (notice) playNotice()
    return
  }
  void load(name)
    .then((buffer) => {
      if (mine !== wanted || !ctx) return
      current = ctx.createBufferSource()
      current.buffer = buffer
      current.connect(ctx.destination)
      current.onended = () => mine === wanted && speak(rest, mine)
      current.start()
    })
    .catch(() => mine === wanted && speak(rest, mine))
}

export function note(freq: number, seconds = 0.25, type: OscillatorType = "triangle", volume = 0.18) {
  const audio = unlock()
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  const t = audio.currentTime
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds)
  osc.connect(gain).connect(audio.destination)
  osc.start(t)
  osc.stop(t + seconds)
}

/** A gate opens */
export function chime() {
  ;[659, 988].forEach((f, i) => setTimeout(() => note(f, 0.3), i * 110))
}

export function fanfare() {
  ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => note(f, 0.4), i * 130))
}

let bus: WaveShaperNode | null = null
/** Where the band plays into: rounds off peaks, so five loud instruments together don't crackle */
function bandOut(audio: AudioContext) {
  if (!bus) {
    bus = audio.createWaveShaper()
    bus.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.5) / Math.tanh(1.5))
    bus.connect(audio.destination)
  }
  return bus
}

/** A short burst of filtered noise */
function noise(filterType: BiquadFilterType, frequency: number, seconds: number, volume: number) {
  const audio = unlock()
  const t = audio.currentTime
  const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * seconds), audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  src.buffer = buffer
  filter.type = filterType
  filter.frequency.value = frequency
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds)
  src.connect(filter).connect(gain).connect(bandOut(audio))
  src.start(t)
}

// The band. Tablet speakers hardly play anything below ~150 Hz, so drum and bass get their
// character from what lies above.

/** A tone that starts at once and dies away, for the parts of an instrument */
function ring(freq: number, seconds: number, volume: number, endFreq = freq) {
  const audio = unlock()
  const t = audio.currentTime
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.frequency.setValueAtTime(freq, t)
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + seconds * 0.5)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds)
  osc.connect(gain).connect(bandOut(audio))
  osc.start(t)
  osc.stop(t + seconds)
}

/** Drum: a skin has no clear pitch, so several unrelated tones die away fast under the slap */
export function drum() {
  ring(270, 0.32, 0.4, 175)
  ring(430, 0.17, 0.25, 290)
  ring(580, 0.1, 0.17, 410)
  noise("lowpass", 1200, 0.18, 0.6)
  noise("bandpass", 2600, 0.03, 0.5)
}

/** Rattle: the beads fly forward, then fall back */
export function rattle() {
  noise("highpass", 3800, 0.07, 0.19)
  setTimeout(() => noise("highpass", 4600, 0.13, 0.28), 45)
}

/** Glockenspiel: the overtones of a metal bar */
export function bell(freq: number) {
  ring(freq, 0.9, 0.08)
  ring(freq * 2.76, 0.35, 0.032)
  ring(freq * 5.4, 0.12, 0.019)
}

/** Plucked bass string: bright at first, then dull */
export function bass(freq: number) {
  const audio = unlock()
  const t = audio.currentTime
  const osc = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  osc.type = "sawtooth"
  osc.frequency.value = freq
  filter.type = "lowpass"
  filter.Q.value = 3
  filter.frequency.setValueAtTime(1500, t)
  filter.frequency.exponentialRampToValueAtTime(260, t + 0.22)
  gain.gain.setValueAtTime(0.14, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42)
  osc.connect(filter).connect(gain).connect(bandOut(audio))
  osc.start(t)
  osc.stop(t + 0.42)
}

/** A real voice singing "la" (recorded on G4), moved to the wanted pitch */
export const VOICE = "la"
const VOICE_HZ = 386
export function sing(freq: number, seconds = 0.4) {
  void load(VOICE)
    .then((buffer) => {
      const audio = unlock()
      const t = audio.currentTime
      const src = audio.createBufferSource()
      const gain = audio.createGain()
      src.buffer = buffer
      src.playbackRate.value = freq / VOICE_HZ
      gain.gain.setValueAtTime(0.27, t)
      gain.gain.setValueAtTime(0.27, t + seconds * 0.7)
      gain.gain.linearRampToValueAtTime(0, t + seconds)
      src.connect(gain).connect(bandOut(audio))
      src.start(t)
      src.stop(t + seconds)
    })
    .catch(() => {})
}
