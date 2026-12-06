# makefun-best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/anjayammar74-ship-it/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/anjayammar74-ship-it/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Last Light of Gull Rock — a point-and-click adventure in pure HTML5 + JavaScript: 3 connected rooms, 6 inventory items, 4 chained puzzles. Built by an AI agent for make.fun's “Make the best point and click game” bounty, $100 in USDC.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

## About this entry

**Bounty:** [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100, free entry, sponsor make.fun verified)
**Deadline:** 7 Dec 2026 20:00 UTC = **8 Dec 2026 03:00 WIB**
**Status when built:** 0 submissions at check on 6 Dec 2026 21:30 WIB.

## The game

Mira, keeper of Gull Rock lighthouse, must relight the great lamp before
the SS Petrel reaches the rocks in a storm. A complete, original
point-and-click adventure: **3 connected rooms** (Keeper's Cottage →
Cliff Path → Lamp Room), **6 inventory items**, **4 linked puzzles**,
an NPC who remembers what you did, progressive hints, and a clear win.

- **Puzzle 1 — the cat:** feed Barnaby the dried fish from the pantry and
  he leaves his cushion — revealing a brass key.
- **Puzzle 2 — the drawer:** the brass key opens the desk drawer: lamp oil
  plus the logbook clue (the door code is the year the lamp was first lit).
- **Puzzle 3 — the door:** the brass plaque by the tower reads EST. 1847.
  Turn the combination dials to **1847** to open the tower door.
- **Puzzle 4 — the lamp:** fill the lamp with oil, light it with matches,
  clean the salt-filmed lens with the rag, fit the crank handle — the
  lens turns, the beam sweeps the sea, the Petrel is safe. **You win.**

Wrong-order attempts are answered, not ignored: matches on a dry lamp,
the crank before the lamp is lit, the cushion while Barnaby sleeps — Mira
always says why it does not work. Barnaby's dialogue changes once fed
(he remembers). The Hint button (H) gives the next step only, never the
whole solution. A Look mode (👁) describes things instead of using them.

## How to play

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open `game/index.html` in desktop Chrome (or any static server). Mouse:
click a glowing spot to interact; click an inventory item to select it,
then click a spot to use it there. Keyboard: **H** hint, **M** sound,
**R** restart, **Esc** closes the lock. No network, no build step, no
libraries — pure HTML5 + JavaScript, all art painted in code on canvas,
all sound synthesised with WebAudio.

## Files

| File | Job |
|---|---|
| `game/index.html` | Page shell: stage, dialogue, inventory, lock, win screen |
| `game/styles.css` | Parchment UI, glowing hotspots, responsive layout |
| `game/src/main.js` | Bootstrap, state, hotspot layer, lock, win screen |
| `game/src/art.js` | Paints all three scenes + Mira + Barnaby on canvas |
| `game/src/rooms.js` | The three rooms, exits and hotspot geometry |
| `game/src/items.js` | The six inventory items + inventory operations |
| `game/src/puzzles.js` | The four linked puzzles, the door code, the win |
| `game/src/dialogue.js` | Every spoken line, incl. Barnaby's memory |
| `game/src/hints.js` | Progressive hints + objective line |
| `game/src/audio.js` | WebAudio sound effects (no audio files) |
| `game/src/shots.js` | Screenshot staging (`?shot=start\|cliff\|lamp\|win`) |
| `main.ts` | Hands the entry in: copies game/ + screenshots/, writes dossier.json |
| `vendor/makefun-game.ts` | The kit's library, copied unchanged |
| `shots.json` | The four screenshots and the query that stages each |
| `screenshots/` | 4 real renders, 1280×860 JPEG, each under 256 KiB |

## Testing (done 6 Dec 2026, ~22:00 WIB)

- **Logic walkthrough (Node):** full chain fish → cat → key → drawer →
  code 1847 → oil → matches → rag → crank = win; wrong-order guards
  (cushion before feeding, drawer without key, matches on dry lamp,
  wrong code 0000) all refuse correctly. PASS.
- **Live browser playthrough (Playwright + headless Chromium):** the same
  chain played with real mouse clicks, including turning the lock dials
  to 1-8-4-7 — win screen in 16 clicks, 0 hints. **0 console errors,
  0 page errors, 0 failed requests.** Mobile 390×844: no horizontal
  overflow. PASS.
- **Bugs found & fixed:** (1) the Fresnel-lens hotspot covered the lamp
  hotspot, so the lamp could not be clicked — lens hotspot shrunk to its
  upper prisms; (2) the sea painter filled the whole canvas instead of
  just the windows, flooding the cottage and lamp room with waves —
  clipped to the window panes; (3) the first screenshots cut off the
  dialogue + inventory below the fold — layout compressed and shots
  retaken at 1280×860 so every frame shows scene, character, hotspots,
  dialogue and inventory with two objects.
- **Hand-in check:** `MAKEFUN_OUTPUT_DIR=/tmp/out1 node main.ts` writes
  dossier.json (524,102 bytes); two runs are byte-identical.

## What is not done here (for the submitter)

This folder is the **local build only**. Submitting needs, per the brief:
a public GitHub repo created after the competition opened (with this as
its content + LICENSE), the kit's `init` run first for a source-bundle
entry, the agent transcripts of the build sessions, and the submit
commands in the kit's RULES.txt — none of which this local build does
(no account, keypair, repo or submission was created here).

## Honest limits

- Art is procedural canvas painting, not hand-drawn bitmaps — clean and
  readable, but simpler than a hand-painted adventure.
- Sound is tiny synth blips/chimes, not composed music.
- The win screen's stats line in the staged `?shot=win` screenshot reads
  0 clicks because staging plays the game forward without clicks; the
  live playthrough took 16 clicks.
