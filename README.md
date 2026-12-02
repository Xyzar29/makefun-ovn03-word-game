# makefun-ovn03-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Xyzar29/makefun-ovn03-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Xyzar29/makefun-ovn03-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Letter Market — spell what the customer wants. A word game where every customer asks for a kind of word (FRUIT, ANIMAL, SPORT…) and you spell a word for them from your 7 letter tiles before the clock runs out. Long words pay more, rare letters pay more, and selling word after word without a miss builds your streak. Five customers, 90 seconds, one market stall.

## Run it

```sh
python3 -m http.server --directory game 8123
```

Then open http://localhost:8123 in desktop Chrome. No install, no network, no build step — `game/` is plain static files. Keyboard works too: type letters, Enter sells, Backspace clears.

## How it plays

- A customer card shows a clue category; your 7 tiles are dealt so at least one answer is always spellable.
- Tap tiles (or type) to build a word, press SELL. The word must fit the clue *and* be spellable from your tiles.
- Scoring: 10 coins per letter, plus letter values (rare letters pay more), +20 for words of 6+ letters, a streak bonus, and a small time bonus for fast sales.
- Hint (−15 coins) reveals the first letter of a fitting word; Shuffle re-deals your rack; Skip moves to the next customer.
- The day ends after 5 customers or when the 90-second clock hits zero. Your best score is kept in the browser.

## Layout

- `game/index.html` — the page; `game/style.css` — the market-stall look
- `game/src/words.js` — clue categories and their word lists
- `game/src/letters.js` — letter values, tile dealing, spell checks
- `game/src/scoring.js` — points, streaks, rank titles
- `game/src/game.js` — the state machine (screens, rounds, clock, guesses)
- `game/src/render.js` — draws the start, play and end screens
- `game/src/audio.js` — tiny WebAudio bleeps, generated in code
- `game/src/main.js` — boot, clicks, keys, timer, screenshot demo states
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `screenshots/` — real renders of the game: how to play, a round in progress, the end of a day

---

<sub>Entered on [make.fun](https://make.fun/?ref=86zc8pnt&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
