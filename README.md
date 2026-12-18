# Bearillion

A daily WashU word game. Each day brings seven prompts about Washington University in St. Louis. Type one answer per prompt. Any valid answer counts, but rarer answers send the bear farther on its walk from the South 40 across St. Louis to the river.

An unofficial student project. Not affiliated with Washington University in St. Louis.

## How it plays

- 7 prompts a day, the same for everyone. A new set unlocks at midnight St. Louis time.
- Each prompt shows for 3 seconds, then you have 25 seconds to answer. Wrong guesses cost only time. Near misses get a "did you mean" you can confirm with Enter.
- Every valid answer has a rarity tier, and the tier alone sets the score:

  | Tier | Points | Depth |
  |---|---|---|
  | 🐣 Freshman | 10 | 100 m |
  | 📚 Sophomore | 15 | 150 m |
  | ☕ Junior | 30 | 300 m |
  | 🎓 Senior | 60 | 600 m |
  | 🦉 Super Senior | 85 | 850 m |
  | 🐻 One in a Bearillion | 100 | 1,000 m |
  | 💤 Overslept | 0 | 0 m |

  Sophomore is the trap: the "obscure" pick everyone else thought of too. Each prompt has exactly one One in a Bearillion answer.
- Distance is points × 10 m, so a perfect day covers 7,000 m. The walk starts on the South 40, then passes Brookings Quadrangle, the Delmar Loop, Forest Park and Downtown, and ends at the Gateway Arch and the riverfront. Afternoon turns to night along the way. Your rank is the stretch you reach: South 40, Brookings Quadrangle, The Loop, Forest Park or Downtown.
- After the seventh prompt, the results screen shows your log, rank, share text and every accepted answer for each prompt.
- Modes: Daily, Unlimited (random sets, as many as you like) and Past (replay earlier daily sets).

## Run it

It is a static site with no build step. The scene is a paper-cut diorama drawn with three.js (r187, bundled in `src/vendor/`, MIT licensed) through an import map. Type is Fraunces and DM Sans, bundled in `src/fonts/` under the SIL Open Font License. The page preloads every module and the prompts, builds only the opening stretch before the first frame, and cuts the rest of the route a few milliseconds per frame, nearest first.

```sh
npm start      # serves on http://localhost:8000
npm test       # answer matching and day rotation tests
```

## Publishing

`.github/workflows/pages.yml` runs the tests and a check on every prompt, then deploys the site to GitHub Pages. It runs:

- on every push to `main`
- every day at 06:05 UTC (just after midnight in St. Louis)
- on demand from the Actions tab

The daily prompts are chosen in the browser from the date, so the site changes days on its own. The daily run keeps the published copy in step with `main`.

One-time setup: in the repo's Settings > Pages, set Source to "GitHub Actions".

## Visitor stats

The page loads [GoatCounter](https://www.goatcounter.com) for cookieless, anonymous visitor counts, using the site code `bearillion` (in `index.html`). It also records an event each time someone finishes a game: `play-complete-daily`, `play-complete-free` or `play-complete-archive`. Visits from localhost aren't counted.

## Editing prompts

All content lives in `src/prompts.json`:

```json
{
  "prompts": [
    {"id": "halls", "prompt": "Name a residence hall on the South 40",
     "source": "https://...",
     "answers": [{"name": "Lee Hall", "aliases": ["lee"], "tier": "freshman"}]}
  ]
}
```

Matching ignores case, punctuation, accents and filler words like "the" and "hall". Add aliases for nicknames and abbreviations. Any valid answer that isn't listed gets rejected, so longer lists are better.

The daily rotation shuffles the pool and uses every prompt once before repeating. Adding prompts reshuffles future days, so append them only before a new cycle starts.

## Layout

- `src/game.js`: round flow, HUD, results, saved progress (localStorage)
- `src/forest.js`: three.js paper diorama, the bear puppet and the tier signposts
- `src/landmarks.js`: the paper-cut St. Louis landmarks along the walk
- `src/config.js`: tiers, timing, the route's zones and their paper palettes, score bands
- `src/match.js`: answer matching and typo suggestions
- `src/daily.js`: day numbering and prompt rotation
- `docs/research/krillion.md`: notes on the rare-answer format this game's mechanics are modeled on
- `docs/research/st-louis-locations.md`: what each stop on the walk looks like, with sources
