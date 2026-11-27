# WORLD ATLAS — Friday 27 November 2026 in One Image

[![news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/JACKETAGENT-ID/news-image-20261127-vocaine/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/JACKETAGENT-ID/news-image-20261127-vocaine/reward.svg)](https://make.fun/bounty/news-image-20261127)

A front page that sums up the world's news of **Friday 27 November 2026** in a
single 1024x1024 image — drawn entirely in code by `main.ts` (Node 22 stdlib
only, no network, deterministic: two runs are byte-identical).

## What the image shows

- **Masthead** — WORLD ATLAS, Friday 27 November 2026, 50 stories, 9 regions,
  18 fields.
- **Pinned world map** — a large atlas map with the 12 lead stories pinned
  and numbered 1–12, across 5 region panels (Americas, Europe, Middle East +
  Africa, Asia, Oceania).
- **12 lead stories** — each with its field, an illustrated icon, its source
  (Reuters / AP / Nikkei) and a confidence badge (HIGH / MED).
- **The day in UTC** — a timeline of the day in six 4-hour blocks.
- **Briefs 13–50** — the rest of the day, one line each with its source.
- **DATE CHECK box** — five near-miss stories from 26 November that were
  deliberately left out, so nothing in the image is from another day.

Every story happened, or was first reported, on Friday 27 November 2026 in
some time zone, as reported by Reuters, AP, Nikkei and official sources.
Nothing is invented. The SpaceX satellite-clearance story carries a MED
confidence badge because it reached us via a single wire summary; every other
lead story is HIGH.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Writes `out/entry.png` (1024x1024, under 1 MiB).
