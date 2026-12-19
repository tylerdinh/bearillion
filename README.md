# Bearillion

A daily WashU trivia game. Each day there are seven questions about life at Washington University in St. Louis. Type one answer per question. Any valid answer counts, but rarer answers send the bear farther on its walk from the South 40 across St. Louis to the river.

Play it at **https://tylerdinh.github.io/bearillion/**.

An unofficial student project. Not affiliated with or endorsed by Washington University in St. Louis.

## How it plays

- 7 questions a day, the same for everyone. New questions unlock at midnight Central time.
- You have 20 seconds to answer each question. Wrong guesses cost only time. Near misses get a "did you mean" you can confirm with Enter.
- Every valid answer has a rarity tier, and the tier alone sets how far the bear goes:

  | Tier | Distance |
  |---|---|
  | Freshman | 100 m |
  | Sophomore | 150 m |
  | Junior | 300 m |
  | Senior | 600 m |
  | Super Senior | 850 m |
  | Bearilliant | 1,000 m |
  | Overslept | 0 m; the bear lies down and naps |

  Each question has exactly one Bearilliant answer. It isn't simply the rarest answer.
- Distance is the score; a perfect day covers 7,000 m. The walk starts on the South 40, then passes Brookings Quadrangle, the Delmar Loop, Forest Park and Downtown, and ends at the Gateway Arch and the riverfront. Afternoon turns to night along the way. Your rank is the stretch you reach.
- After the seventh question, a results ticket shows your distance, each round, the route bar, your stats and share text. Tap a round to see every accepted answer.
- Modes: Today, Unlimited (random sets, as many as you like) and Past (replay earlier days).

## Run it

It's a static site with no build step. The scene is a paper-cut diorama drawn with three.js (r187, bundled in `src/vendor/`, MIT licensed) through an import map. Type is Fraunces and DM Sans, bundled in `src/fonts/` under the SIL Open Font License. The page preloads every module, the questions and the schedule. It builds only the opening stretch before the first frame, then cuts the rest of the route a few milliseconds per frame, nearest first.

```sh
npm start          # serves on http://localhost:8000
npm test           # matching, day numbering and schedule tests
npm run build      # generate src/prompts.json from the answer bank
npm run check      # build, then validate the questions and schedule
npm run schedule   # plan the next 30 days of questions
npm run misses     # list answers players typed that were rejected
```

## Questions and the update pipeline

The full process, and the editorial rules for what makes a good question, are in [docs/question-pipeline.md](docs/question-pipeline.md). In short:

1. **The answer bank.** `data/bank/*.json` holds every answer once, tagged with the questions it answers and its tier in each, and `data/questions.json` holds the questions. `npm run build` generates `src/prompts.json`, the file the game loads; checks and deploys build it first, so never edit it by hand. An entry looks like:

   ```json
   {"name": "Fattened Caf", "aliases": ["Bytes Cafe"], "questions": {"dining": "bearillion"}, "sources": ["https://..."]}
   ```

   Matching ignores case, punctuation, accents and filler words like "the", "hall" and "professor". It also expands short forms like "cs" and "econ", ignores word order, and forgives typos. Add aliases for nicknames and abbreviations. Any real answer that isn't listed gets rejected, so longer lists are better. To stop using a question, set `"retired": true` on it rather than deleting it, so Past days still play.
2. **The schedule.** `src/schedule.json` fixes the seven questions for each date. Past days, today and tomorrow never change. `npm run schedule` re-plans the days after that, putting new questions first and then the ones unused longest. Days past the end of the schedule fall back to a rotation computed from the day number.
3. **Missed answers.** When the game rejects an answer, it sends an anonymous GoatCounter event, `miss/<question id>/<answer>`, once per round. `npm run misses` (needs `GOATCOUNTER_TOKEN`) lists the most-typed rejected answers per question, so gaps can be researched and added.
4. **The weekly refresh.** `.github/workflows/refresh.yml` runs every Monday. Claude follows the pipeline guide: it adds missed answers it can verify, re-checks stale questions, adds new current ones and extends the schedule. It then opens a pull request. Nothing reaches players until the pull request is merged.

The research behind the current bank is in `docs/research/`.

## Publishing

`.github/workflows/pages.yml` runs the tests and `npm run check`, then deploys to GitHub Pages:

- on every push to `main`
- every day at 06:05 UTC (just after midnight in St. Louis)
- on demand from the Actions tab

The weekly refresh needs two repository secrets (Settings > Secrets and variables > Actions):

- `ANTHROPIC_API_KEY`, for the Claude run.
- `GOATCOUNTER_TOKEN`, a GoatCounter API key with read access to stats, for the missed-answers report.

## Visitor stats

The page loads [GoatCounter](https://www.goatcounter.com) for cookieless, anonymous visitor counts, using the site code `bearillion` (in `index.html`). Visits from localhost aren't counted. Besides page views, it records these events, none of which carries an identifier:

- `play-complete-daily`, `play-complete-free` or `play-complete-archive` when someone finishes a game.
- `score/<day>/<points>` once per device per day, for the daily score curve.
- `player/<day>/new` or `player/<day>/returning` alongside it: whether this device has finished an earlier daily game. Players who clear their browser storage or play in a private window count as new.
- `miss/<question id>/<answer>` when an answer is rejected. The answer is normalized and cut to 40 characters.

## Layout

- `src/game.js`: round flow, HUD, results ticket, saved progress (localStorage), missed-answer events
- `src/forest.js`: three.js paper diorama, the bear puppet and the tier signposts
- `src/landmarks.js`: the paper-cut St. Louis landmarks along the walk
- `src/config.js`: tiers, timing, the route's zones and their paper palettes, rank bands
- `src/match.js`: answer matching and typo suggestions
- `src/daily.js`: day numbering and the fallback rotation
- `data/bank/`, `data/questions.json`: the answer bank and the questions
- `src/prompts.json`, `src/schedule.json`: the generated questions the game loads, and the daily schedule
- `scripts/`: building from the bank (`build.js`), schedule planning (`plan.js`, `schedule.js`), validation (`check.js`), deploy stamping (`stamp.js`), GoatCounter reports (`misses.js`, `scores.js`)
- `docs/question-pipeline.md`: how questions are written, verified and refreshed
- `docs/research/`: sources for the questions, notes on the Krillion format the mechanics are modeled on, and reference notes for each landmark

## License

[MIT](LICENSE), © 2026 Tyler Dinh. Bundled third-party files keep their own licenses: three.js is MIT (`src/vendor/LICENSE-three.txt`), and Fraunces and DM Sans are under the SIL Open Font License (`src/fonts/OFL-*.txt`). The license doesn't cover the names or marks of Washington University in St. Louis or Krillion.
