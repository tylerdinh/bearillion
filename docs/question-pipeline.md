# Question pipeline

How Bearillion gets good, current questions every day, with answers that
have been checked against sources.

## The loop

1. **Players reveal gaps.** When the game rejects an answer, it sends an
   anonymous GoatCounter event `miss/<question id>/<answer>`, once per round.
   Nothing else about the player is sent.
2. **A weekly report lists them.** `npm run misses` (needs `GOATCOUNTER_TOKEN`)
   prints the most-typed unaccepted answers per question, skipping any the
   bank already accepts.
3. **Claude researches and drafts.** Every Monday, `.github/workflows/refresh.yml`
   runs Claude with this file as its brief. Claude adds the real answers it can
   verify and refreshes stale questions. It also adds new questions on current
   topics, extends the schedule and opens a pull request.
4. **A person approves.** Nothing reaches players until the pull request is
   reviewed and merged. Merging deploys the site.

Run any step by hand:

- `npm run misses -- 30`: unaccepted answers from the last 30 days.
- `npm run misses -- --today`: unaccepted answers to today's questions, for a
  same-day pass (the `review-misses` skill in `.claude/skills/` runs one).
- `npm run schedule`: plan the next 30 days.
- `npm run check`: validate the bank and schedule; deploys run this too.

## Files

- **`data/bank/*.json` is the answer bank.** Every answer appears once, as an
  entry tagged with each question it answers and its tier there:

  ```json
  {"name": "Andrew Martin", "aliases": ["Chancellor Martin", "Martin"],
   "questions": {"alumni": "freshman"}, "sources": ["https://..."]}
  ```

  Files are split by topic (`people`, `campus`, `academics`, `sports`,
  `stlouis`). To reuse an answer in another question, add that question's id
  to its `questions` rather than copying it.
- **`data/questions.json` holds the questions.** Each has an `id`, the
  `prompt` (ending in a period), a `checked` date (the date its answers were
  last verified, YYYY-MM-DD) and its `sources`. It can also take
  `retired: true` to stop scheduling it. A new question is a new entry here
  plus the tags on its answers.
- **`src/prompts.json` is generated.** `npm run build` writes it from the
  bank, and `npm run check` and every deploy run the build first. Never edit
  it by hand.
- **`src/schedule.json` maps each date to its seven question ids.** Past days,
  today and tomorrow are locked, and so is every day up to the optional
  `pinnedThrough` date. `npm run schedule` re-plans the later days, putting
  never-used questions first, then the longest unused.
- **Never delete a question that has been scheduled.** Retire it, so the Past
  list still plays. Never edit a locked day by hand.

## What makes a good question

- **Current and relevant to undergraduates now.** It's about things students
  live with: professors, dining, dorms, traditions, the Loop, St. Louis. Avoid
  history quizzes, such as the 1904 Olympics or 19th-century chancellors,
  unless the answers are common knowledge on campus.
- **Many valid answers.** At least 8, ideally 30 or more, so rare answers exist
  to find.
- **Verifiable.** Every answer comes from a source you actually read: an
  official WashU page, Student Life (studlife.com), Wikipedia, a business's own site, or
  an official list. If you can't verify an answer, leave it out.
- **Dining venues come from WashU Dining's own data.** The dining site
  (washudining.sodexomyway.com) shows only a short menu; the full list of
  venues, including cafés inside academic buildings such as the Fattened Caf, is
  JSON embedded in the page source. Read that, not the visible page.
- **Complete for what students actually type.** Include nicknames and
  shorthand as aliases (e.g. "BD", "Fattened Caf", "orgo"). Missing a real
  answer a student types is the worst failure; check the misses report for
  these first.

## Tiers

Rate how many undergrads would name each answer within 20 seconds:

| Tier | Points | Who names it |
| --- | --- | --- |
| Freshman | 10 | Most players; the first thing that comes to mind. |
| Sophomore | 15 | Many players. |
| Junior | 30 | Players who know campus well. |
| Senior | 60 | A few. |
| Super Senior | 85 | Deep cuts. |
| Bearilliant | 100 | Exactly one per question, picked for fun (below). |

**Bearilliant is not the rarest answer.** It's the answer that is most
satisfying to land on: a beloved insider favourite that at least a few
players will actually type. Example: for "Name a WashU professor.", the
professor everyone loves. An answer so obscure that nobody types it makes a
bad gem.

## Weekly refresh checklist (for the Claude run)

1. Read `reports/misses.md` if it exists. For each unaccepted answer that is
   real and verifiable, add it (or add it as an alias) with a source. Ignore
   jokes, typos of existing answers, and anything you can't verify.
2. Re-verify any question whose `checked` date is older than 180 days.
   Remove answers that no longer exist (e.g. a closed café), add new ones,
   and update `checked`.
3. Add 49 new questions, enough for seven days without a repeat, following the
   rules above. At least 28 must be about WashU. Keep each one narrow enough
   that one or two official pages hold every answer. Include `sources` and
   `checked` on each. `npm run check` warns when upcoming days start repeating.
4. Make every change in `data/bank/` and `data/questions.json`, never in
   `src/prompts.json`. Run `npm run check` (which builds), `npm run schedule`
   and `npm test`. Fix any failures.
5. Arrange the new days in `src/schedule.json` so each has at least four WashU
   questions, a mix of topics and at most one professor question. Set
   `pinnedThrough` to the last day you arranged, so `npm run schedule` keeps it.
6. Open a pull request. In its description, list every added or removed
   answer with its source, and the gem for each new question with a one-line
   reason.
