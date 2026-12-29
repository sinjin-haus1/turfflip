# TurfFlip 🌱

**Faceless AI video generator for artificial turf installers.**

Upload before/after photos of a turf installation → get a faceless, narration-backed
before/after video optimized for TikTok, Reels, and Shorts. No face time, no editing skills.

> *"This yard was dirt and dead grass. Watch this."*
> — TurfFlip auto-generated narration hook

---

## Why This Niche

Artificial turf installation is one of the most satisfying transformation formats on short-form
video, and the before/after gap is enormous: bare dirt, dead grass and mud become a clean,
green, usable backyard in a single video.

**Live view-count evidence (YouTube, verified Dec 29 2026 via `yt-dlp`):**

| Search | Top view counts |
|---|---|
| `artificial turf installation before and after` | 1.30M · 581K · 129K · 94K · 80K |
| `artificial turf backyard transformation` | 2.26M · 1.30M · 442K · 251K |
| `artificial grass installation shorts` | 770K · 643K · 251K · 223K |
| `fence installation before and after` (adjacent comparator) | 1.52M · 1.08M · 909K |

**TikTok tags in play:** `#artificialturf` · `#turfinstallation` · `#backyardmakeover` ·
`#petfriendlyturf` · `#beforeandafter` · `#satisfyingprocess` · `#diybackyard` ·
`#homeimprovement`

**Why it works as a product:**

- **Zero audience mismatch.** Every turf installer already shoots the before and the after —
  usually from a drone. The raw material already exists and is already vertical video.
- **A finished yard is the only ad that matters.** For this buyer, the transformation *is* the
  sales pitch. A homeowner signs a $8K–$25K install after seeing the yard go from dirt to green.
- **The work is inherently faceless.** Base compaction, seams, infill, edge detail, reveal —
  no presenter needed. Perfect for a faceless model.
- **High ticket, real budget.** A $8K–$25K install means one extra closed job per month pays
  for this many times over.
- **Zero coverage in the portfolio.** No existing app serves turf installers — the 79-app
  portfolio covers auto detail, HVAC, tint, pool, lawn, pressure washing, pet, hair, brow,
  lash, nail, tattoo, teeth, golf, combat, flooring, cabinet refinishing and more.

---

## Stack

- **Backend:** NestJS 11 · TypeScript · MongoDB (Mongoose) · GraphQL (Apollo) · JWT
- **Media:** FFmpeg pipeline · TTS narration service · Cloudinary upload
- **Frontend:** Next.js · React · Material UI (dark theme) · Apollo Client
- **Publishing:** TikTok · Instagram Reels · YouTube Shorts (social accounts module)

---

## Core Features

- **Turf job intake** — job type (install / replace / repair / refresh / pet-friendly / custom
  color), turf material (polyethylene, polypropylene, nylon, rubber, recycled, blended), yard
  style (small patio → commercial), before/after images, location.
- **One-click faceless video generation** — 6 render styles:
  `TURF_REVEAL`, `DRONE_TRANSFORM`, `SEAM_DETAIL`, `PET_FRIENDLY`, `BEFORE_AFTER`,
  `FULL_YARD_REVEAL`; aspect ratios 9:16 / 1:1 / 16:9.
- **Narration that sells the job** — TTS hooks written for turf installers, not generic
  home-improvement filler.
- **Trending caption + hashtag library** — per-style captions carrying `#artificialturf`,
  `#turfinstallation`, `#backyardmakeover`.
- **Social publishing** — connect TikTok / Instagram / YouTube and publish straight from the
  dashboard.
- **Stripe billing** — Starter / Pro / Team subscriptions with Stripe Checkout, webhook-driven
  subscription state, customer portal, and per-plan monthly video quota enforced on generation.
- **Deployment pipeline** — GitHub Actions CI (typecheck + jest + `next build`), Render blueprint
  for API + static frontend, Dockerfile for container deploys.
- **Launch assets** — landing page copy, cold email / DM / phone scripts, 30-day launch plan and
  activation checklist in `LAUNCH.md`.

---

## Billing

```graphql
query { plans { tier name priceMonthly monthlyVideoQuota features } }
query { myQuota { allowed used limit tier } }
mutation { createCheckoutSession(tier: PRO) { url } }
```

Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and the three `STRIPE_PRICE_*` ids in `.env`.
Without a Stripe key the API still runs and returns a local checkout URL, so the flow is testable
in development.

---

## Getting Started

```bash
# Backend
npm install
cp .env.example .env
npm run start:dev        # http://localhost:4000/graphql

# Frontend
cd frontend
npm install
npm run dev              # http://localhost:3000
```

**Environment:** `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `OPENAI_API_KEY` (TTS),
`TIKTOK_*` / `INSTAGRAM_*` / `YOUTUBE_*` for publishing, `STRIPE_*` for billing.
See `.env.example`.

---

## API (GraphQL)

```graphql
mutation {
  createTurfJob(input: {
    jobType: INSTALL
    turfMaterial: POLYETHYLENE
    yardStyle: FULL_BACKYARD
    beforeImageUrl: "https://..."
    afterImageUrl: "https://..."
  }) { _id }
}

mutation {
  generateVideo(input: {
    turfJobId: "<job id>"
    beforeImageUrl: "https://..."
    afterImageUrl: "https://..."
    style: DRONE_TRANSFORM
    aspectRatio: R9_16
  }) { _id status outputUrl }
}
```

---

## Revenue Model

| Plan | Price | Includes |
|---|---|---|
| Starter | $49/mo | 15 videos/mo |
| Pro | $99/mo | 40 videos/mo + auto-posting |
| Team | $249/mo | 3 seats + API access |

~50–100 Pro subscribers → $5K–$10K/mo.

---

## License

MIT
