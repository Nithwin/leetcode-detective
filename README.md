# 🔍 LeetCode Detective

![LeetCode Detective Screenshot](image.png)

**AI cheating detection engine for LeetCode profiles.**

Forensic analysis tool that uses statistical heuristics and pattern detection to identify AI-assisted competitive programming. Enter any username — get a detailed confidence report.

---

## Features

- **6-Dimension Scoring** — Rating Gap, Climb Speed, Hard Deficit, Acceptance Rate, Skill Variance, Contest Consistency
- **Contest Forensics** — Rating curve analysis, Q4 solve rates, performance anomaly detection
- **Red Flag Engine** — Flags impossible skill combos and suspicious patterns
- **PDF Reports** — One-click export with gauge, breakdowns, and findings
- **Privacy** — Public data only, no signup, no tracking

## Tech Stack

| Layer        | Technology                              |
|:-------------|:----------------------------------------|
| **Framework**| Next.js 16 (App Router)                 |
| **Styling**  | Tailwind CSS v4, custom crimson theme   |
| **Fonts**    | Outfit + JetBrains Mono                 |
| **Icons**    | Lucide React                            |
| **Animations** | GSAP + ScrollTrigger                  |
| **PDF**      | html2canvas + jsPDF                     |
| **APIs**     | LeetCode GraphQL, third-party stats     |

## Getting Started

```bash
# Install
npm install

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Pages

| Route            | Description                     |
|:-----------------|:--------------------------------|
| `/`              | Landing page — Hero, Features, How It Works, FAQ |
| `/detect`        | Username input + scan trigger    |
| `/report/[user]` | Full AI detection report         |

## Design

Crimson detective theme — deep blacks with red/ember accents, floating pill-shaped header, glassmorphic cards, ambient grid overlay, GSAP scroll animations, and responsive mobile-first design.

## Disclaimer

This tool provides statistical analysis for preliminary screening only. It does not constitute definitive proof of AI usage. Only LeetCode's internal systems have access to the data needed for conclusive evidence.

---

Built with Next.js, Tailwind CSS v4, and GSAP.
