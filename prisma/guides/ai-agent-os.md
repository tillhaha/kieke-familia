> **Quelle:** „AI Agents: The Most Valuable Skill You Can Learn in 2026 (Full Course)“, Open Residency: Remy Gaskell im Gespräch mit Mark Brazil (2:24 h, Juli 2026).
>
> **Hinweis:** Ein Transkript war nicht abrufbar. Grundlage sind die Kapitel des Videos, die Episodenbeschreibungen und Remys eigene Artikel. Wo das Video nur das Thema nennt (z. B. Ordnernamen, Dateiinhalte), ist die Umsetzung praxisnah ergänzt und als Beispiel gekennzeichnet.

## Zusammenfassung

**Kernthese:** Wer AI nur im Chat nutzt, startet jede Session bei null und erklärt sein Business immer wieder neu. Remy baut stattdessen ein **„AI Operating System“**: einen Ordner auf dem Rechner, aus dem ein Agent-Harness (Claude Code, alternativ Codex oder Antigravity) läuft, mit Kontextdateien, Gedächtnis, Tool-Anbindungen und Skills. Nach seiner Aussage bringt ihm das 5–10x Output.

**Die wichtigsten Ideen:**

- **Chat → Agent:** Ein Agent ist ein Modell, das in einer Schleife arbeitet: *Observe → Think → Act*, mit Tools, bis die Aufgabe erledigt ist.
- **Tunen statt bauen:** Für die meisten lohnt es sich nicht, einen Agenten selbst zu programmieren. Man nimmt einen fertigen Harness und tunt ihn mit Kontext, Tools und Skills.
- **Onboarding wie bei einem echten Mitarbeiter:** Eine `CLAUDE.md` (bzw. `AGENTS.md`) erklärt dem Agenten, wer er ist, für wen er arbeitet und wie er arbeiten soll.
- **Memory, das sich selbst verbessert:** Der Agent hält Learnings und Korrekturen fest, damit Fehler nicht zweimal passieren.
- **MCP-Connectoren als „universeller Übersetzer“** zu Gmail, Slack, Notion, Kalender, CRM usw.
- **Security & Permissions** bewusst setzen, bevor der Agent schreiben oder senden darf.
- **Starter-Tool-Stack:** u. a. Apify, Composio, Firecrawl, Higgsfield.
- **Skills = SOPs für die AI:** Einen Prozess einmal erklären, danach immer wieder per Befehl abrufen. 3–5 neue Skills pro Woche, der Effekt compoundet.
- **Agent-OS-Ordnerstruktur** mit globaler Ebene und Projekt-Ebene.
- **Ausblick:** Teams werden kleiner, Intrapreneurship (Mitarbeitende automatisieren ihre Arbeit selbst mit Agenten) wird wichtiger.

## Das Framework im Überblick

| # | Baustein | Frage, die er beantwortet | Artefakt |
|---|---|---|---|
| 1 | Harness & Loop | Womit arbeitet der Agent? | Claude Code / Codex |
| 2 | OS-Ordner | Wo lebt alles? | Ein Root-Ordner |
| 3 | Kontext | Wer bin ich, was ist das Business? | CLAUDE.md + context/ |
| 4 | Memory | Was hat der Agent gelernt? | memory/ |
| 5 | Tools (MCP) | Worauf darf er zugreifen? | Connectoren |
| 6 | Security | Was darf er ohne Rückfrage? | Permissions |
| 7 | Skills | Wie erledigt er wiederkehrende Jobs? | SKILL.md je Prozess |
| 8 | Automatisierung | Was läuft ohne mich? | Scheduled Tasks, Subagents |

## Step-by-Step Guide

### Schritt 1 – Harness wählen und den Agent-Loop verstehen

**Ziel:** Ein Werkzeug meistern, statt fünf anzutesten.

1. Einen Harness wählen: Remy empfiehlt Claude Code, Codex oder Antigravity gehen auch. Das Modell ist der Motor, der Harness das Auto.
2. Eine echte Aufgabe geben (z. B. „Analysiere dieses Video und fasse die Hooks zusammen“) und beobachten, wie der Agent liest, plant, Tools nutzt und sich korrigiert.
3. Grundbegriffe lernen: Context Window, Sessions, wann man eine neue Session startet.

**Ergebnis:** Du weißt, wie der Loop aussieht und wo er ohne Kontext scheitert.

### Schritt 2 – Den OS-Ordner anlegen

**Ziel:** Ein zentraler Ort, aus dem der Agent immer startet.

1. Einen Root-Ordner anlegen und den Harness immer von dort starten.
2. Zwei Ebenen trennen: **global** (gilt überall: wer du bist, Stil, Regeln) und **Projekt** (gilt nur für ein Thema oder Team).
3. Struktur anlegen (Beispiel, Namen frei wählbar):

```
ai-os/
├── CLAUDE.md            # globales Onboarding
├── context/
│   ├── me.md            # Rolle, Ziele, Arbeitsweise
│   ├── business.md      # Produkt, Kunden, Markt
│   └── voice.md         # Ton & Stilbeispiele
├── memory/
│   ├── learnings.md     # Korrekturen & Erkenntnisse
│   └── decisions.md     # getroffene Entscheidungen
├── projects/
│   └── <projekt>/CLAUDE.md   # projektspezifischer Kontext
├── .claude/skills/
│   └── <skill>/SKILL.md      # SOPs
└── outputs/             # Ergebnisse
```

4. Den Ordner mit Git versionieren (Backup, Änderungen nachvollziehbar).

### Schritt 3 – Kontextdateien schreiben (Onboarding)

**Ziel:** Der Agent kennt dich und dein Business vom ersten Prompt an. Ohne Kontext weiß er bei „Schreib mir eine Cold Email“ weder, wer du bist, noch was du verkaufst.

1. **CLAUDE.md kurz halten** und als Inhaltsverzeichnis nutzen. Inhalt:
   - Rolle des Agenten (z. B. „Du bist mein Head of Content“)
   - Ziele und Prioritäten
   - Arbeitsregeln (Sprache, Format, was er nie tun soll)
   - Verweise: „Für Business-Kontext lies context/business.md“
2. **Details in `context/` auslagern:** me.md, business.md, voice.md (mit 2–3 echten Textbeispielen von dir).
3. Schnellstart: Lass dich vom Agenten interviewen („Stell mir 20 Fragen zu meinem Business und schreib daraus business.md“).
4. Testen: Dieselbe Aufgabe mit und ohne Kontext laufen lassen und vergleichen.

### Schritt 4 – Ein Memory-System, das sich selbst verbessert

**Ziel:** Jede Korrektur macht den Agenten dauerhaft besser.

1. In die CLAUDE.md eine Regel schreiben: „Wenn ich dich korrigiere oder wir etwas Neues lernen, trag es in memory/learnings.md ein.“
2. Entscheidungen separat in `memory/decisions.md` festhalten (was, warum, wann).
3. Am Ende einer Session: „Was hast du heute gelernt? Aktualisiere das Memory.“
4. Regelmäßig (z. B. wöchentlich) konsolidieren: Doppeltes zusammenführen, wiederkehrende Learnings als feste Regel in die CLAUDE.md oder einen Skill übernehmen.

### Schritt 5 – Tools per MCP anbinden

**Ziel:** Der Agent arbeitet direkt in deinen Apps statt mit Copy-Paste.

1. Mit 2–3 Apps starten, die du täglich nutzt (z. B. Kalender, Mail, Notion oder Drive).
2. MCP-Connectoren im Harness hinzufügen. Für viele Apps auf einmal eignet sich ein Aggregator wie **Composio**.
3. Für Web-Daten: **Firecrawl** (Websites scrapen) und **Apify** (fertige Scraper, z. B. für Social Media).
4. Jeden Connector mit einer kleinen, ungefährlichen Aufgabe testen (erst lesen, dann schreiben).

### Schritt 6 – Security & Permissions

**Ziel:** Volle Produktivität ohne böse Überraschungen.

1. **Least Privilege:** Zuerst nur Lesezugriff, Schreiben und Senden erst, wenn du dem Setup vertraust.
2. Aktionen mit Außenwirkung (Mail senden, löschen, posten, bezahlen) immer mit Bestätigung.
3. Keine Passwörter oder API-Keys in Markdown-Dateien, dafür env-Variablen oder einen Secret-Store nutzen.
4. Den Agenten nur in seinem OS-Ordner arbeiten lassen und die Permission-Einstellungen des Harness regelmäßig prüfen.
5. Bei Unternehmensdaten: Richtlinien und erlaubte Tools vorher klären.

### Schritt 7 – Skills als SOPs bauen

**Ziel:** Wiederkehrende Arbeit einmal erklären, dann per Befehl abrufen.

1. Einen Prozess wählen, den du mindestens wöchentlich machst (Meeting-Prep, Morning Brief, Research, Post schreiben).
2. Ihn einmal gemeinsam mit dem Agenten durchspielen, bis das Ergebnis stimmt.
3. Dann: „Mach daraus einen Skill.“ Eine gute SKILL.md enthält:
   - Zweck und wann der Skill greift
   - Benötigte Inputs
   - Schritte in Reihenfolge
   - Output-Format (mit Beispiel)
   - Qualitätskriterien bzw. Checkliste
4. Skill nutzen, Ergebnis bewerten, SKILL.md nachschärfen.
5. Rhythmus: 3–5 neue Skills pro Woche. Größere Rollen aus mehreren Skills zusammensetzen (z. B. „LinkedIn Operator“ = Ghostwriter + Outreach + Grafik).

### Schritt 8 – Automatisieren und skalieren

**Ziel:** Teile des OS laufen, ohne dass du sie anstößt.

1. Skills als **Scheduled Tasks** laufen lassen (z. B. Morning Brief werktags um 7 Uhr). Lokal laufen sie nur, solange der Rechner an ist.
2. **Subagents** für parallele oder spezialisierte Aufgaben einsetzen.
3. Skills und Connectoren als **Plugin** bündeln, um sie mit Team oder Kunden zu teilen.
4. Monatlich reviewen: Welche Skills werden genutzt? Was fehlt? Was gehört ins Memory?

## Starter-Tool-Stack

| Tool | Wofür |
|---|---|
| Claude Code (alt. Codex, Antigravity) | Agent-Harness |
| Composio | Viele App-Integrationen über einen Connector |
| Apify | Fertige Scraper, z. B. für Social Media |
| Firecrawl | Websites in sauberen Text bzw. Markdown umwandeln |
| Higgsfield | Bild- und Video-Generierung |
| Wispr Flow | Diktieren statt tippen (Empfehlung des Hosts) |
| Git / GitHub | Backup und Versionierung des OS |

## 4-Wochen-Fahrplan

- **Woche 1:** Harness wählen, OS-Ordner anlegen, CLAUDE.md, me.md und business.md schreiben.
- **Woche 2:** Memory-Regel einbauen, 2–3 Connectoren anbinden, Permissions setzen.
- **Woche 3:** Erste 3–5 Skills für deine häufigsten Aufgaben.
- **Woche 4:** Ersten Skill als Scheduled Task automatisieren, Memory konsolidieren, nächste Skills planen.

---

Quellen: [Video auf YouTube](https://www.youtube.com/watch?v=5p-sq8v3OXw) · [AI with Remy: How I run my entire business from Claude Code](https://www.aiwithremy.com/posts/how-i-run-my-entire-business-from-claude-code)
