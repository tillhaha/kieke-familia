// src/lib/kidsAreas.ts
// Finds the areas to colour in a black-and-white picture, so that a drawing from outside can be
// filled and painted like our own sheets. Pure, tested.

/** Darker than this counts as a line */
const LINE = 190
/** Width of the outline left around a big black patch, and how thick (half) a patch must be to count */
const OUTLINE = 7
const THICK = 15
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

/**
 * Big black patches (ears, hair) become white with an outline, so that they can be coloured, too;
 * eyes and other small ones stay. Returns the new brightness per pixel.
 */
export function hollow(light: ArrayLike<number>, width: number, height: number): Uint8ClampedArray {
  const n = width * height
  const out = Uint8ClampedArray.from(light)
  // Distance to the nearest light pixel in two sweeps (straight 1, diagonal √2)
  const far = new Float32Array(n)
  for (let i = 0; i < n; i++) far[i] = light[i] < LINE ? 1e4 : 0
  const sweep = (from: number, step: 1 | -1) => {
    for (let k = 0, i = from; k < n; k++, i += step) {
      if (!far[i]) continue
      const x = i % width
      const row = i - step * width
      const inside = row >= 0 && row < n
      if (step === 1 ? x > 0 : x < width - 1) far[i] = Math.min(far[i], far[i - step] + 1)
      if (!inside) continue
      far[i] = Math.min(far[i], far[row] + 1)
      if (x > 0) far[i] = Math.min(far[i], far[row - 1] + Math.SQRT2)
      if (x < width - 1) far[i] = Math.min(far[i], far[row + 1] + Math.SQRT2)
    }
  }
  sweep(0, 1)
  sweep(n - 1, -1)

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

/**
 * `light` = brightness per pixel, 0 black to 255 white. Lines belong half to the area on either
 * side, so colour reaches under them and no white edge is left.
 */
export function findAreas(light: ArrayLike<number>, width: number, height: number): Areas {
  const n = width * height
  const NONE = 0xffff
  const labels = new Uint16Array(n).fill(NONE)
  // Lines made one pixel thicker, which closes small gaps
  const wall = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    if (light[i] >= LINE) continue
    const x = i % width
    wall[i] = 1
    if (x > 0) wall[i - 1] = 1
    if (x < width - 1) wall[i + 1] = 1
    if (i >= width) wall[i - width] = 1
    if (i < n - width) wall[i + width] = 1
  }

  const queue = new Int32Array(n)
  let head = 0
  let tail = 0
  let count = 0
  const seen = new Uint8Array(n)
  for (let start = 0; start < n && count < NONE; start++) {
    if (wall[start] || seen[start]) continue
    head = tail = 0
    queue[tail++] = start
    seen[start] = 1
    while (head < tail) {
      around(queue[head++], width, n, (j) => {
        if (wall[j] || seen[j]) return
        seen[j] = 1
        queue[tail++] = j
      })
    }
    if (tail < MIN_PIXELS) continue
    for (let i = 0; i < tail; i++) labels[queue[i]] = count
    count++
  }
  if (!count) return { labels: labels.fill(0), boxes: [{ left: 0, top: 0, right: width, bottom: height }] }

  // Every other pixel joins the nearest area
  head = tail = 0
  for (let i = 0; i < n; i++) if (labels[i] !== NONE) queue[tail++] = i
  while (head < tail) {
    const i = queue[head++]
    around(i, width, n, (j) => {
      if (labels[j] !== NONE) return
      labels[j] = labels[i]
      queue[tail++] = j
    })
  }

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
