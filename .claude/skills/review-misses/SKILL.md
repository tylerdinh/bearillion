---
name: review-misses
description: Review today's missed answers, the answers players typed that Bearillion rejected for today's seven questions, and add the real ones to the bank. Use when the user says "review" or asks to check or fix today's misses.
---

# Review today's missed answers

Players who type a correct answer that the bank lacks get zero points. This pass finds those gaps while today's questions are still live, so later players get the points. Same-day speed matters more than reaching every last miss.

## 1. Get the report

The token comes from `$GOATCOUNTER_TOKEN`, or else the file `~/.config/bearillion/goatcounter-token`. If neither exists, stop and ask the user to copy a GoatCounter API key (with read access to stats) and run:

```
! mkdir -p ~/.config/bearillion && pbpaste > ~/.config/bearillion/goatcounter-token && chmod 600 ~/.config/bearillion/goatcounter-token
```

Then run:

```
GOATCOUNTER_TOKEN="${GOATCOUNTER_TOKEN:-$(cat ~/.config/bearillion/goatcounter-token)}" node scripts/misses.js --today > reports/misses-today.md
```

It lists, per question, every answer typed today that the bank still rejects, with counts. Note the total count per question; step 5 compares against it.

## 2. Give every miss a verdict

Every miss typed twice or more gets exactly one verdict, and every single-count miss is skimmed for real answers:

- **Alias.** A shorthand, nickname, partial name or common misspelling of an answer the bank already has for this question ("Lee" for Lee & Beaumont, "347" for Analysis of Algorithms). `src/match.js` already tolerates small typos and filler words, so add a misspelling only when it is common and the matcher still misses it.
- **New answer.** A real answer the bank lacks. Verify it in step 3.
- **Reject.** Wrong category, a joke, gibberish, or unverifiable.

The prompt's wording is the boundary. Hold to it:

- A near miss from the wrong category is rejected: a club sport for "varsity sport", a WILD opener for "headliner", a residence hall for "residential community". The one exception is when the bank answer's own name contains the typed name; then it is an alias ("Zetcher" for Umrath & Zetcher).
- "St. Louis neighborhood" accepts City of St. Louis neighborhoods and St. Louis County municipalities. It does not accept towns in other counties or in Illinois.

## 3. Verify new answers

Every new answer needs a source you actually read, as the "Verifiable" rule in `docs/question-pipeline.md` describes. Wikipedia counts as verified. When several questions need research, dispatch one research subagent per question in parallel. Tell each one to return the URL for every verified item and to say "unverified" instead of guessing. Leave out anything that stays unverified.

## 4. Edit the bank

Follow `docs/question-pipeline.md` for the entry format and tiers. Then:

- Before adding an entry, search every `data/bank/*.json` file for an entry with that name. If one exists, add this question's id to its `questions` instead of creating a duplicate.
- Rate new answers by the tier table. Most same-day additions are Senior or Super Senior. Each question already has its one Bearilliant answer; leave it as it is.
- Append each new source URL to the question's `sources` in `data/questions.json`.
- `src/prompts.json` and `src/schedule.json` are generated; `npm run check` rebuilds `prompts.json`.

## 5. Check

`npm run check` and `npm test` pass. Rerun the step 1 command. For each question, the drop in total misses from step 1 is how many of today's misses are now accepted.

## 6. Report, then ask before deploying

Give the user:

- A table, one row per question: "now accepted X of Y" and what was added.
- What was rejected and why, grouped by reason.
- Every judgment call, such as a borderline alias or a source that disagreed with another, so the user can overrule it.

Pushing to `main` deploys the live site. Ask the user before you commit and push. Match the commit style of earlier missed-answer passes in `git log`.
