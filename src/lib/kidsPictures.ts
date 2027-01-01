// src/lib/kidsPictures.ts
// Files of pictures painted in the kids area and of the colouring pictures an AI drew (kidsWishes.ts). Like receipts they live outside public/
// (volume at /app/data in production) and are only served by /api/kids/pictures/[id] and /api/kids/wishes/[id].
import { mkdir, readFile, unlink, writeFile } from "fs/promises"
import path from "path"
import { randomBytes } from "crypto"

const DIR = path.join(process.cwd(), "data", "kids")
export const MAX_PICTURE_BYTES = 4 * 1024 * 1024
export const MAX_PICTURES = 500

/** Keys come from newPictureKey; basename() guards against anything else */
const fullPath = (key: string) => path.join(DIR, path.basename(key))

export const newPictureKey = () => `${Date.now()}-${randomBytes(8).toString("hex")}.png`

export async function writePicture(key: string, data: Buffer) {
  await mkdir(DIR, { recursive: true })
  await writeFile(fullPath(key), data)
}
export const readPicture = (key: string) => readFile(fullPath(key))
export const deletePicture = (key: string) => unlink(fullPath(key)).catch(() => {})
