// src/lib/kidsAreas.ts
// Finds the areas to colour in a black-and-white picture, so that a drawing from outside can be
// filled and painted like our own sheets. Pure, tested.

/** Darker than this counts as a line */
const LINE = 190
/** Width of the outline left around a big black patch, and how thick (half) a patch must be to count */
const OUTLINE = 7
const THICK = 15
/** Gaps in a line up to twice as wide are closed (half the width of the smallest way through) */
const GAP = 5
/** Smaller patches aren't worth a tap; they go to the area next to them */
const MIN_PIXELS = 220

export type Box = { left: number; top: number; right: number; bottom: number }
/** `labels` = the area of every pixel, 0-based; `boxes` = how far each area reaches (right/bottom exclusive) */
export type Areas = { labels: Uint16Array; boxes: Box[] }

/** Calls `visit` for the pixels above, below and beside */
function around(i: number, width: number, n: number, visit: (j: number) => void) {
  const x = i % width
  if (x > 0) visit(i - 1)
  if (x < width - 1) visit(i + 1)
  if (i >= width) visit(i - width)
  if (i < n - width) visit(i + width)
}

/** Per pixel the distance to the nearest one where `from` holds, in two sweeps (straight 1, diagonal √2) */
function distances(n: number, width: number, from: (i: number) => boolean): Float32Array {
  const far = new Float32Array(n)
  for (let i = 0; i < n; i++) far[i] = from(i) ? 0 : 1e4
  const sweep = (start: number, step: 1 | -1) => {
    for (let k = 0, i = start; k < n; k++, i += step) {
      if (!far[i]) continue
      const x = i % width
      const row = i - step * width
      if (step === 1 ? x > 0 : x < width - 1) far[i] = Math.min(far[i], far[i - step] + 1)
      if (row < 0 || row >= n) continue
      far[i] = Math.min(far[i], far[row] + 1)
      if (x > 0) far[i] = Math.min(far[i], far[row - 1] + Math.SQRT2)
      if (x < width - 1) far[i] = Math.min(far[i], far[row + 1] + Math.SQRT2)
    }
  }
  sweep(0, 1)
  sweep(n - 1, -1)
  return far
}

/** A frame or black edge around the picture: the part inside it. Looks at the outer eighth of each side. */
export function insideFrame(light: ArrayLike<number>, width: number, height: number): Box {
  /** How many rows (or columns) to drop: up to the last one that is mostly black */
  const drop = (depth: number, length: number, at: (row: number, k: number) => number) => {
    let rows = 0
    for (let row = 0; row < depth / 8; row++) {
      let dark = 0
      for (let k = 0; k < length; k++) if (light[at(row, k)] < LINE) dark++
      if (dark > length * 0.8) rows = row + 1
    }
    return rows && Math.min(rows + 1, depth) // one more for the blurred edge
  }
  return {
    left: drop(width, height, (x, y) => y * width + x),
    top: drop(height, width, (y, x) => y * width + x),
    right: width - drop(width, height, (x, y) => y * width + width - 1 - x),
    bottom: height - drop(height, width, (y, x) => (height - 1 - y) * width + x),
  }
}

/**
 * Big black patches (ears, hair) become white with an outline, so that they can be coloured, too;
 * eyes and other small ones stay. Returns the new brightness per pixel.
 */
export function hollow(light: ArrayLike<number>, width: number, height: number): Uint8ClampedArray {
  const n = width * height
  const out = Uint8ClampedArray.from(light)
  const far = distances(n, width, (i) => light[i] >= LINE)

  const queue: number[] = []
  const seen = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    if (far[i] < THICK || seen[i]) continue
    seen[i] = 1
    queue.push(i)
    while (queue.length) {
      const j = queue.pop()!
      out[j] = (far[j] - OUTLINE) * 255
      around(j, width, n, (k) => {
        if (seen[k] || far[k] <= OUTLINE) return
        seen[k] = 1
        queue.push(k)
      })
    }
  }
  return out
}

/** Makes one area of those that touch without a line in between; returns how many are left */
function join(labels: Uint16Array, width: number, n: number, count: number, none: number): number {
  const touching = new Map<number, number>()
  const touch = (a: number, b: number) => {
    if (a === b || a === none || b === none) return
    const pair = Math.min(a, b) * count + Math.max(a, b)
    touching.set(pair, (touching.get(pair) ?? 0) + 1)
  }
  for (let i = 0; i < n; i++) {
    if (i % width < width - 1) touch(labels[i], labels[i + 1])
    if (i < n - width) touch(labels[i], labels[i + width])
  }
  const into = Array.from({ length: count }, (_, i) => i)
  const root = (a: number): number => (into[a] === a ? a : (into[a] = root(into[a])))
  for (const [pair, length] of touching) {
    if (length > GAP * 2) into[root(pair % count)] = root(Math.floor(pair / count))
  }
  const numbers = new Map<number, number>()
  for (let a = 0; a < count; a++) if (!numbers.has(root(a))) numbers.set(root(a), numbers.size)
  for (let i = 0; i < n; i++) if (labels[i] !== none) labels[i] = numbers.get(root(labels[i]))!
  return numbers.size
}

/**
 * `light` = brightness per pixel, 0 black to 255 white. Lines belong half to the area on either
 * side, so colour reaches under them and no white edge is left.
 *
 * Drawings have gaps in their lines, so first only places wide enough for a ball count (radius
 * GAP), which can't roll through a gap. They grow back to the lines; what is left are narrow
 * places: those with lines all around become areas of their own, corners join what they belong to.
 * Areas that touch in more than one gap's width were one (a face with eyes and nose in between).
 */
export function findAreas(light: ArrayLike<number>, width: number, height: number): Areas {
  const n = width * height
  const NONE = 0xffff
  const labels = new Uint16Array(n).fill(NONE)
  const far = distances(n, width, (i) => light[i] < LINE)
  const queue = new Int32Array(n)
  let count = 0

  /** Each connected group of pixels where `free` holds becomes an area if it is large enough and `keep` agrees */
  const label = (free: (i: number) => boolean, keep: (pixels: Int32Array) => boolean) => {
    const seen = new Uint8Array(n)
    for (let start = 0; start < n && count < NONE; start++) {
      if (seen[start] || !free(start)) continue
      let head = 0
      let tail = 0
      queue[tail++] = start
      seen[start] = 1
      while (head < tail) {
        around(queue[head++], width, n, (j) => {
          if (seen[j] || !free(j)) return
          seen[j] = 1
          queue[tail++] = j
        })
      }
      const pixels = queue.subarray(0, tail)
      if (!keep(pixels)) continue
      for (const i of pixels) labels[i] = count
      count++
    }
  }
  /** All areas grow step by step into pixels without an area where `free` holds */
  const grow = (free: (i: number) => boolean, steps = Infinity) => {
    let head = 0
    let tail = 0
    for (let i = 0; i < n; i++) if (labels[i] !== NONE) queue[tail++] = i
    for (let step = 0; step < steps && head < tail; step++) {
      for (const end = tail; head < end; head++) {
        const i = queue[head]
        around(i, width, n, (j) => {
          if (labels[j] !== NONE || !free(j)) return
          labels[j] = labels[i]
          queue[tail++] = j
        })
      }
    }
  }

  label((i) => far[i] > GAP, (pixels) => pixels.length >= MIN_PIXELS / 4)
  grow((i) => far[i] > 1, GAP * 1.5)
  label((i) => labels[i] === NONE && far[i] > 1, (pixels) => {
    if (pixels.length < MIN_PIXELS) return false
    let open = 0
    for (const i of pixels) around(i, width, n, (j) => { if (labels[j] !== NONE) open++ })
    return open <= GAP * 2
  })
  grow((i) => far[i] > 1)
  count = join(labels, width, n, count, NONE)
  if (!count) return { labels: labels.fill(0), boxes: [{ left: 0, top: 0, right: width, bottom: height }] }
  grow(() => true)

  const boxes: Box[] = Array.from({ length: count }, () => ({ left: width, top: height, right: 0, bottom: 0 }))
  for (let i = 0; i < n; i++) {
    const box = boxes[labels[i]]
    const x = i % width
    const y = (i - x) / width
    if (x < box.left) box.left = x
    if (x >= box.right) box.right = x + 1
    if (y < box.top) box.top = y
    if (y >= box.bottom) box.bottom = y + 1
  }
  return { labels, boxes }
}
