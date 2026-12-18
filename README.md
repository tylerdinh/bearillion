# Bearillion

A daily WashU word game. Each day brings seven prompts about Washington University in St. Louis. Type one answer per prompt. Any valid answer counts, but rarer answers walk the bear deeper into Forest Park.

An unofficial student project. Not affiliated with Washington University in St. Louis.

## How it plays

- 7 prompts a day, the same for everyone. A new set unlocks at midnight St. Louis time.
- Each prompt shows for 3 seconds, then you have 25 seconds to answer. Wrong guesses cost only time. Near misses get a "did you mean" you can confirm with Enter.
- Every valid answer has a rarity tier, and the tier alone sets the score:

  | Tier | Points | Distance |
  |---|---|---|
  | 🐿️ Squirrel | 10 | 100 m |
  | 🦚 Peacock | 15 | 150 m |
  | 🦌 Deer | 30 | 300 m |
  | 🦊 Fox | 60 | 600 m |
  | 🦉 Owl | 85 | 850 m |
  | 🐻 Golden Bear | 100 | 1,000 m |
  | 🍂 Lost | 0 | 0 m |

  Peacock is the trap: the "clever" pick that everyone else thought of too. Each prompt has exactly one Golden Bear.
- Depth is points × 10 m, so a perfect day reaches 7,000 m: the Golden Den. Along the way the trail passes Brookings Quadrangle, Skinker Boulevard, Art Hill, Grand Basin, the Jewel Box, Deer Lake, Kennedy Forest and the Old Woods. Day turns to night as you go deeper.
- After the seventh prompt, the results screen shows your trail log, score band, share text and every accepted answer for each prompt.
- Modes: Daily, Wander (unlimited random walks) and Archive (past days).

## Run it

It is a static site with no build step.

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

## Editing prompts

All content lives in `src/prompts.json`:

```json
{
  "prompts": [
    {"id": "halls", "prompt": "Name a residence hall on the South 40", "hint": "",
     "source": "https://...",
     "answers": [{"name": "Lee Hall", "aliases": ["lee"], "tier": "squirrel"}]}
  ],
  "landmarks": [{"depth": 450, "text": "A trail note shown as the bear passes 450 m"}]
}
```

Matching ignores case, punctuation, accents and filler words like "the" and "hall". Add aliases for nicknames and abbreviations. Any valid answer that isn't listed gets rejected, so longer lists are better.

The daily rotation shuffles the pool and uses every prompt once before repeating. Adding prompts reshuffles future days, so append them only before a new cycle starts.

## Layout

- `src/game.js`: round flow, HUD, results, saved progress (localStorage)
- `src/forest.js`: canvas scene, bear and trail markers
- `src/config.js`: tiers, timing, zones, score bands
- `src/match.js`: answer matching and typo suggestions
- `src/daily.js`: day numbering and prompt rotation
- `docs/research/krillion.md`: notes on the rare-answer format this game's mechanics are modeled on
