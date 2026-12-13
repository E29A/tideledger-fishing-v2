# Tideledger II — build notes + Pre-Submit Gate (2026-12-14, improvement loop)

Trigger: v1 blind round 1 rank 4529/9613, score 511465 (>1000), window open to
2026-12-14T12:00Z, quota can_submit. v1 autopsy: 36 species / 5 waters / 12 baits /
9 rods / 7 days, overlapping HUD text on the cast shot, flat shapes, median score.
Archetype (lessons-judged-creative.md): winners name enormous counted scope in the
title; screenshot variety is scope evidence; complete game at a glance.

## Candidate variants judged pairwise (gate item 5)
- A "Bigger Ledger": double every count (72/8/18/14/14d/12q), keep the proven
  cast-hook-fight-market loop, add aquarium trophy wall, weather+tide+moon,
  NPC memory, mini-events, 8 legendaries. Screenshots: cast / legendary fight /
  shiny catch + 72 logbook / full market.
- B "Boat Voyage": sail between islands on a map, fuel and storms. Fresher map
  shot, but splits the loop, halves fishing depth, riskier in the window.
- C "Tournament Circuit": rival anglers + bracket days. Strong story, but rivals
  are text-only at this size and the market/logbook scope shrinks.
Pairwise on brief criteria (complete at a glance > fun/depth > counted scope >
screenshot variety): A beats B (depth + scope evidence in every shot), A beats C
(market/logbook/aquarium visible vs rival text), B beats C. Winner: A, built.

## Gate results
1. Requirements line by line: static game/ (no network, no libs), main.ts hand-in
   copies game/ + screenshots/ and writes dossier via unchanged vendor lib,
   4 screenshots 1280x720 JPEG each <256KiB, LICENSE MIT at root, README 3 badges
   for E29A/tideledger-fishing-v2 + bounty link. Kit check + bundle dry-run below.
2. Brief coverage: water (8 waters), line (cast arc + bobber + fight line), fish
   on the end (underwater fight), catch counted (catch card + log + creel),
   log/shop worth of the day (72 logbook, dusk market, price board, ledger,
   orders, quests). Keyboard + mouse both play. Original names/art/sound.
3. Budget: source ~55KB in dossier (cap 160KB text) — deliberately legible;
   scope counts doubled vs v1 instead of byte padding.
4. Archetype diff: title carries 72/8/18/14/14/12; every screenshot shows a
   different system at full density. Remaining gap vs top: flat vector art.
5. Candidates: A/B/C above, A won pairwise.
6. Screenshot bar: 4 real renders inspected frame by frame; v1's overlaps
   (day-banner dots, clipped name plate, clipped footer) fixed with fixed HUD
   zones + text truncation; no clipped footer, no overlapping text.
7. Fresh-eyes top 3: (a) catch panel text ran under the logbook grid — FIXED
   (left column constrained, wrapped); (b) HUD chips truncated counts — FIXED
   (smaller type, wider chips); (c) ray/legendary fish read as a flat blob —
   mitigated (smaller, eye placed, stripes softened), accepted.
8. Mechanics: README badges + bounty link done; repo About homepage
   make.fun/bounty/best-fishing-game-20261213-1200 + topic makefun = parent on
   upload; claim code saved by parent after submit.
9. External second judge Sol/Xingchi: DISABLED (Xingchi dead) — skipped and
   disclosed; internal red-team done instead (item 7). Fable review not attempted
   in this builder session (window discipline); not claimed.

Kit check (local, pre-upload): pass competition_open, snapshot, license_osi,
entrypoint, screenshot_caps; only failure transcripts_present (parent bundles);
repo_public/owner/created/commit/duplicate resolve at GitHub upload+submit.
Bundle --dry-run from builder session finds no harness sessions (expected;
parent bundles builder+coordinator sessions as with v1). Kit copy level 198 vs
site 200 noted by check — parent may refresh kit before bundling.
