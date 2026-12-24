// src/app/kids/sound.ts
// Sound of the kids area via Web Audio: spoken clips (public/kids-audio/*.mp3) and simple notes.
// iOS only allows sound after a tap, so the shell calls unlock() on every pointerdown.
"use client"

let ctx: AudioContext | null = null
let current: AudioBufferSourceNode | null = null
let wanted = 0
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

export function preload(names: string[]) {
  names.forEach((n) => void load(n).catch(() => {}))
}

export function hush() {
  wanted++
  try {
    current?.stop()
  } catch {}
  current = null
}

/** Speaks a clip; a newer one replaces it */
export function say(name: string) {
  hush()
  const mine = wanted
  void load(name)
    .then((buffer) => {
      if (mine !== wanted || !ctx) return
      current = ctx.createBufferSource()
      current.buffer = buffer
      current.connect(ctx.destination)
      current.start()
    })
    .catch(() => {})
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

export function fanfare() {
  ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => note(f, 0.4), i * 130))
}

export function kick() {
  const audio = unlock()
  const t = audio.currentTime
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.frequency.setValueAtTime(150, t)
  osc.frequency.exponentialRampToValueAtTime(45, t + 0.15)
  gain.gain.setValueAtTime(0.5, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
  osc.connect(gain).connect(audio.destination)
  osc.start(t)
  osc.stop(t + 0.2)
}

export function rattle() {
  const audio = unlock()
  const t = audio.currentTime
  const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * 0.08), audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  src.buffer = buffer
  filter.type = "highpass"
  filter.frequency.value = 5000
  gain.gain.setValueAtTime(0.16, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
  src.connect(filter).connect(gain).connect(audio.destination)
  src.start(t)
}
