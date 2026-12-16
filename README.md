# Lantern Row — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kazeokhairan-cyber/spot-difference-20261216-makefun/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kazeokhairan-cyber/spot-difference-20261216-makefun/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

An original spot-the-difference game built for the
[make.fun bounty "Make the best spot the difference game"](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Six hand-painted canvas scenes — a lantern-lit night market, a clockmaker's
workshop, a rooftop observatory, a botanical glasshouse, a puppet theatre and
a midnight bakery — each hiding 7–9 sneaky-but-fair differences: a sign that
lost its final S, a cat whose tail curls the other way, a comet that swung
round, a croissant that was sold.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step, no assets — every picture is drawn in code
and every sound is synthesised with WebAudio.

- **Mouse** — hover to float the twin magnifier (a 2.1× lens over the same
  spot on both pictures), click a difference on either picture to claim it.
- **Keyboard** — arrow keys move the reticle, Tab switches picture,
  Enter claims, `H` hint, `P` pause, `R` restart, `M` mute.
- Found differences get big numbered gold markers on both pictures; the HUD
  counts how many are **left to find**.
- Misclicks cost 5 seconds. Hints cost 150 points and cool down for 18s.
- Streaks multiply your score; clearing a scene earns 1–3 stars and a time
  bonus. The **Daily** button shuffles the six scenes by calendar date.

## Layout

- `game/index.html`, `game/styles.css` — page frame and HUD
- `game/js/paint-kit.js` — seeded randomness and shared drawing vocabulary
- `game/js/scenes-market.js` — Lantern Row + The Clockmaker
- `game/js/scenes-atelier.js` — The Observatory + The Glasshouse
- `game/js/scenes-fair.js` — The Puppet Theatre + The Midnight Bakery
- `game/js/differences.js` — panel rendering, hit-testing, gold markers
- `game/js/audio.js` — WebAudio sound synthesis
- `game/js/hud.js` — DOM HUD (counter, timer, tray, overlay)
- `game/js/game.js` — the hunt: lens, input, scoring, progression
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` via `vendor/makefun-game.ts` (the kit's copy, unchanged)
- `screenshots/` — four real gameplay captures, cover first

## License

MIT — see [LICENSE](LICENSE).
