// scripts/seed-guides.ts
// Imports the guides in prisma/guides/*.md into the Guide table (published).
// Only creates guides whose slug doesn't exist yet — edits made in the app are never overwritten.
// Run once after `npx prisma db push`:  npx tsx scripts/seed-guides.ts
import "dotenv/config"
import { readFileSync } from "fs"
import { join } from "path"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"

const GUIDES = [
  {
    slug: "ai-agent-os",
    title: "AI Agent OS – Zusammenfassung & Step-by-Step Guide",
    summary:
      "Remy Gaskells Framework in 8 Schritten: Harness, Kontextdateien, Memory, MCP-Tools, Security, Skills und Automatisierung.",
    file: "ai-agent-os.md",
  },
]

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool as ConstructorParameters<typeof PrismaPg>[0]) })

async function main() {
  for (const g of GUIDES) {
    const exists = await prisma.guide.findUnique({ where: { slug: g.slug }, select: { id: true } })
    if (exists) {
      console.log(`  – ${g.slug} exists, skipped`)
      continue
    }
    const markdown = readFileSync(join(__dirname, "..", "prisma", "guides", g.file), "utf8")
    await prisma.guide.create({
      data: { slug: g.slug, title: g.title, summary: g.summary, markdown, published: true },
    })
    console.log(`  ✓ ${g.slug} created`)
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
