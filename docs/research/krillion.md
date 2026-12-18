# Krillion: mechanics research

Researched 2026-12-18. This covers mechanics only, described in my own words. It reproduces none of Krillion's art, copy or questions.

## Sources

- **[P1]** https://krillion.io/: the live game. Its Next.js JS bundles (`/_next/static/chunks/*.js`, deploy `dpl_G9WiqATgkzg3EFtRvSyQJE1ViYFk`) were downloaded and read for constants and logic. A citation like "P1 bundle" means the value was read straight from that code.
- **[P2]** https://krillion.io/faq: the creator's own FAQ.
- **[P3]** https://krillion.io/packs: the themed-packs page.
- **[S1]** *Secondary:* https://mobilesyrup.com/2026/11/30/trivia-game-krillion-dive-deep-rare-answers
- **[S2]** *Secondary:* https://aiidelist.com/blog/krillion-game-guide-how-to-play-rare-answers

The premise in the brief was partly wrong. **Krillion is not multiple-choice trivia.** It is a daily *rare-answer* game. Each prompt names a category, and you type one free-text answer. The more obscure your valid answer, the more points you score, and each point sinks the krill deeper. [P1, S1]

Creator: a solo developer who goes by "kp" and describes themselves as a 23-year-old American CS graduate. [P2] The code counts Day 1 from 2026-07-16 (`EPOCH_DATE`). [P1 bundle]

---

## 1. Core loop

- **Daily set:** 7 prompts per day, the same for every player. [P1 meta description, P1 bundle `ROUNDS_PER_DAY = 7`]
- **Intro screen:** a collapsible "how to play" panel, the dive number and current streak, and one big begin button. [P1 bundle, DailyIntro]
- **Prompt format:** an open category ("name a thing that ..."). Each prompt has a curated set of hundreds or thousands of accepted answers, many with aliases. [P2, S1]
  - **Input:** one free-text field. Max length is 256 characters. Browser autocorrect and spellcheck are turned off. [P1 bundle `MAX_ANSWER_LENGTH = 256`]
  - **No multiple choice, no true/false.**
- **Per-round phases** [P1 bundle]:
  1. `preview`: the prompt card appears and a 3-second countdown pill says the clock is about to start (`PREVIEW_MS = 3000`).
  2. `answering`: 25 seconds to submit (`ANSWER_MS = 25000`).
  3. `feedback`: the krill plunges and the result banner shows.
  4. You press Next (or Enter) to descend to the next prompt. After prompt 7, the button becomes "surface" instead.
- **Submitting** posts to the server (`/api/submit`), which can answer in four ways [P1 bundle]:
  - **Accepted:** returns a tier. The round ends and the krill sinks.
  - **Autocorrect suggestion:** the server rewrites your input to the nearest known answer or alias and puts it back in the field. You must submit again to confirm. The FAQ explains that this can produce surprising matches through aliases. [P1 bundle, P2]
  - **"Check your spelling"**, or **rejected** (not in the answer set): a shake effect, a reject sound and a short message. **The clock keeps running and you can try again with no penalty.** A wrong guess costs only time.
  - **Timeout:** whatever is still in the box is auto-submitted. If that is empty or invalid, the round is a **miss** worth 0 points.
- **There is no "correct vs wrong" in the usual sense.** Every valid answer scores something. How much depends on its rarity tier.

## 2. Depth system (as it works today)

### Unit and formula

- **Unit:** metres.
- **Depth = total points × 10 m.** [P1 bundle: `depth = prev + 10 * tier.score`; results screen shows `-(10*score)m`; how-to text says every point is 10 m]
- **Maximum:** a perfect day is 7 × 100 = 700 points, or 7,000 m. That is labelled the trench floor. [P1 bundle `MAX_DAY_SCORE = 700`]

### Rarity tiers

There are 6 tiers. Points come only from the answer's tier. [P1 bundle `TIERS`]

| Tier id | Points | Metres | Share emoji | Meaning (paraphrased) |
|---|---|---|---|---|
| plankton | 10 | 100 | bubbles | the answer everyone gives first |
| tooclever | 15 | 150 | clown | the "obscure" pick everyone reaches for; a trap tier just above the most common |
| schooler | 30 | 300 | fish | solid, mid-popularity |
| rare | 60 | 600 | squid | genuinely uncommon |
| deepcut | 85 | 850 | lantern | very obscure |
| krillion | 100 | 1,000 | star | one hand-picked "gem" answer per prompt |
| miss | 0 | 0 | black square | timed out, or nothing valid |

- **Fixed points:** there is **no** scaling for speed, streak or difficulty. [P1 bundle: score is validated as the sum of tier scores]
- **How rarity is set** [P2]:
  - Some prompts use a word or name familiarity database.
  - Others use LLM assistance plus a manual pass.
  - The top "gem" answer is chosen for fun factor as well as rarity.
  - The result screens also show per-answer evidence. Depending on the prompt, that is a "N other players chose this" count, IMDb votes, Goodreads ratings or a familiarity score. [P1 bundle]
- **Difficulty vs depth:** difficulty does **not** rise with depth. The 7 prompts are a fixed daily set, and depth is purely the result of the answers you gave. Whether prompts are ordered by difficulty is **UNVERIFIED**.

### Scenery labels (purely cosmetic)

The background scrolls past real-ocean landmarks at set depths. [P1 bundle `OCEAN_THEME.ambient`]

- **Named zones:**
  - roughly 1,040 m: Midnight Zone
  - 3,000 m: Abyssal Zone
  - 6,000 m: Hadal Zone
  - 7,000 m: trench floor, labelled as where a perfect dive ends
- **Fact captions in between:** about 15 of them at specific depths, alternating left and right, such as where sunlight fades, record dives, famous wrecks and pressure facts.
- **Colour:** the water darkens through 7 colour stops at 0, 150, 350, 800, 1,400, 2,600 and 5,200 m. It goes from mid blue to near black.

### Plunge animation

This is the most distinctive piece of the format. [P1 bundle `plunge()`]

1. When an answer lands, dashed "tier lines" fade in below the krill. Each line marks where every tier *would* land it, labelled with the tier name and points.
2. The krill sinks past the lines. Each line it crosses lights up and plays a tick sound.
3. It stops at its tier's line. A banner shows the tier name, "+N PTS" and a quip.
4. Each tier has its own motion and effects:
   - Plankton: a sad wobble.
   - Too Clever: a swarm of fish crosses the screen, mocking you.
   - Rare: a red flash.
   - Deep Cut: the screen dims and an angler-light glows.
   - Krillion: a gold flash, a sparkle orbit, and the krill turns gold for the rest of the dive.
5. On a miss, the krill bobs down slightly and back with a sad animation. The depth does not change.

### Audio

Sound effects play for: begin, descend, submit, reject, sink, crossing a tier line, landing, a special krillion sting, a miss, a tick and surfacing. There is a mute toggle at top right. [P1 bundle]

### Finale

After round 7, the krill rises back to the surface (2.5–9 s, scaled by depth), then the results screen appears. [P1 bundle `finale()`]

## 3. Timers, lives, streaks, hints, power-ups

- **Timer:** a 3 s preview, then 25 s per prompt. [P1 bundle]
  - Shown two ways: a round sonar dial with the seconds remaining, and a thin "fuse" bar under the input that shrinks.
  - In the last ~3 s the dock goes "hot": a pink border and a faster sonar sweep.
  - Opening the menu does not pause the clock.
  - [S2] mentions a 20 s timer; that belongs to a third-party companion, not krillion.io.
- **Lives / oxygen / health:** none. All 7 prompts are always played. [P1 bundle]
- **Daily streak:** counts consecutive days played. [P1 bundle]
  - Shown on the intro and results screens.
  - Unlocks cosmetic mascot skins at 5, 14 and 30 days, and further.
- **Hints, skips, power-ups:** none were found in the daily game code. The only "hint" is a static line on the card reminding you that rarer answers sink deeper. [P1 bundle] Treat "none" as high-confidence but based on the code lacking them.
- **Retry:** unlimited resubmits within the 25 s window. Only one scored dive per day. [P1 bundle, P1 how-to]

## 4. End condition and results screen

- **End condition:** the game ends after prompt 7, never early. [P1 bundle]
- **Results screen contents, top to bottom** [P1 bundle, results component]:
  1. "Dive #N complete" and a big score number, with depth beside it (for example `-3,600m`).
  2. A histogram of today's scores with your position marked, and a "better than X% of today's players" line.
  3. **Dive log:** one row per round with its tier and points.
  4. **Score bands:** your total maps to a verdict band named after a tier. The bands are 0–150, 151–250, 251–350, 351–449 and 450+, and yours is highlighted.
  5. **Copy result** and **Share…** buttons. Share uses the native share sheet when the browser supports it.
  6. A "keep diving" link to Unlimited, plus links to Archive and Packs.
  7. **Per-round answer reveal:** each round expands to show the *full* answer set.
     - Filter by tier, sort by popularity metric, and search.
     - Shows how many other players chose your answer.
  8. **Logbook:** streak, games played, average and best score.
  9. A countdown to the next dive.
- **Share text format** [P1 bundle `buildShareText`]:

  ```
  <GameName> #<dayNumber> <emoji>
  <score>

  <7 tier emojis in round order, black square for a miss>
  ```

  A setting can append the site URL. Unlimited, Archive and Shuffle modes use the same shape with a mode symbol added.
- **Leaderboard:** no global ranked leaderboard was found. Social comparison comes from three places [P1]:
  - the percentile and histogram
  - a Friends page with invite links
  - an optional "My Krillion" account that syncs progress via Google sign-in
- **Refresh:** a new set of 7 prompts every day at midnight **America/New_York**. [P1 bundle `nextResetISO`, timezone constant]

### Other modes

- **Unlimited:** more 7-prompt dives beyond the daily one. [P1 menu]
- **Archive:** replay past daily dives. [P1 menu]
- **Themed packs:** 30 sets each. Current packs are Words & Language, Movies, Sports and Geography, with Music coming. [P3]
  - Packs re-skin the same descent engine with a different "world", wording and unit. The code has a `theme` object with `world`, colour `stops`, `ambient` labels and `copy.unit`/`sinkVerb`. [P1 bundle]
  - Pricing is inconsistent across sources:
    - The packs page says "Free for now · BETA". [P3]
    - The code shows a $5 pack unlock. [P1 bundle]
    - [S1] says $5 removes ads and unlocks Unlimited and the Archive.
    - Any purchase removes ads site-wide. [P2]
  - **Current paywall terms are UNVERIFIED.**
- **Puffer Party:** real-time multiplayer, hot-potato style. [P2, S1]
  - A hidden random fuse of 10–30 s is passed between players by answering, with a floor of 8 s. [P2]
  - Up to 11 players. [S1, UNVERIFIED]

## 5. UI layout

All of this comes from the P1 bundle and CSS.

- **Canvas:** a full-screen fixed stage with a pixel-art look (VT323 font, crisp-edged SVG icons, CRT scanline overlay). The scene is a vertically scrolling world.
- **Top HUD:** at most 720 px wide, centred.
  - left: DEPTH box (`0m`)
  - centre: 7 progress dots that fill as rounds complete, plus a "PROMPT n OF 7" label
  - right: SCORE box
- **Mute button:** just below the HUD, on the right.
- **Mascot:** a 64 px krill near the horizontal centre of the screen. The camera follows it down. Tapping it plays a little "poke" animation and a speech bubble.
- **Prompt card:** placed in the world at the krill's current depth, near the top, and spanning the width. It shows the round label, the prompt text and a small hint line.
- **Bottom dock**, which slides up during the answer phase (at most 600 px wide):
  - the sonar timer dial
  - the text input with the fuse bar under it
  - a submit button
  - rejection messages float just above the dock
- **Feedback phase:** the dock is replaced by one centred Next or Surface button.
- **Mobile vs desktop:** the layout is mobile-first and single-column. It handles the safe-area inset and the on-screen keyboard (visual viewport). There are many small-width breakpoints between 339 and 540 px, and particle counts are lowered under 700 px wide. On desktop the same column is centred, with ad rails on the sides.
- **Controls:**
  - **Enter** submits.
  - **Enter** advances to the next round during feedback.
  - Clicking or tapping does the same.
  - No other keyboard shortcuts were found.
- **Accessibility:** a high-contrast / colourblind toggle in settings, reduced-motion support and ARIA live regions for corrections.

## 6. Other distinctive points

- **Inverted trivia:** knowing the *obvious* answer is worth little. The skill is recalling something valid but uncommon, under time pressure. The clown "Too Clever" tier punishes the cliché obscure pick by scoring it only just above the most common answer.
- **Wrong answers cost only time:** generous retries plus server-side autocorrect and aliases keep frustration low.
- **The tier-ladder plunge:** after each answer, showing where every tier *would* have landed teaches the scoring system visually.
- **Post-game reveal:** the full answer list with popularity data is a big part of the payoff. Players browse what they could have said.
- **Theme engine:** depth, colour stops, ambient landmark captions, mascot and wording are all data-driven per theme. That maps directly onto a forest/bear re-skin.
- **Cosmetics:** seasonal sprites and streak-unlocked mascots add retention without touching scoring.

## UNVERIFIED / open questions

- Whether the 7 daily prompts are ordered by difficulty.
- Current pricing and paywall: which of Unlimited and Archive are free versus $5.
- How duplicate or near-duplicate answers within a round are handled. Moot, since only one accepted answer ends the round.
- The size of the player base. "Millions" comes only from secondary headlines and could not be confirmed.
