// game.js — the state machine: screens, rounds, the clock, guesses and
// scoring. The renderer reads this state and draws it; nothing in here
// touches the DOM, so the rules can be tested on their own.

import { mulberry32, randomSeed } from "./random.js";
import { pickCategory, pickTargetWord } from "./words.js";
import { dealTiles, canSpell, spellableWords } from "./letters.js";
import {
  HINT_COST,
  TOTAL_ROUNDS,
  TOTAL_SECONDS,
  MIN_WORD_LENGTH,
  scoreWord,
  timeBonus,
} from "./scoring.js";

export { TOTAL_ROUNDS, TOTAL_SECONDS, MIN_WORD_LENGTH, HINT_COST };

export function newGame(seed) {
  return {
    screen: "start", // start | play | end
    seed: seed || randomSeed(),
    rng: null,
    round: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    secondsLeft: TOTAL_SECONDS,
    category: null,
    targetWord: "",
    tiles: [],
    guess: [], // tile ids, in the order tapped
    sold: [], // { word, category, points, breakdown }
    guesses: 0,
    correct: 0,
    hintUsed: false,
    hintLetter: "",
    feedback: null, // { kind: 'good'|'bad'|'info', text }
    usedCategories: [],
    timerRunning: false,
    over: false,
  };
}

export function currentGuess(state) {
  return state.guess.map((id) => state.tiles[id].letter).join("");
}

export function startGame(state, seed) {
  state.seed = seed || randomSeed();
  state.rng = mulberry32(state.seed);
  state.screen = "play";
  state.round = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.secondsLeft = TOTAL_SECONDS;
  state.sold = [];
  state.guesses = 0;
  state.correct = 0;
  state.usedCategories = [];
  state.over = false;
  state.timerRunning = true;
  nextRound(state);
  return state;
}

export function nextRound(state) {
  if (state.round >= TOTAL_ROUNDS) {
    endGame(state);
    return state;
  }
  state.round += 1;
  state.category = pickCategory(state.rng, state.usedCategories);
  state.usedCategories.push(state.category.id);
  state.targetWord = pickTargetWord(state.category, state.rng);
  state.tiles = dealTiles(state.targetWord, state.rng);
  state.guess = [];
  state.hintUsed = false;
  state.hintLetter = "";
  state.feedback = {
    kind: "info",
    text: `Round ${state.round} of ${TOTAL_ROUNDS} — sell the customer a word!`,
  };
  return state;
}

export function toggleTile(state, tileId) {
  if (state.screen !== "play" || state.over) return state;
  const pos = state.guess.indexOf(tileId);
  if (pos >= 0) {
    state.guess.splice(pos, 1);
  } else if (state.guess.length < 7) {
    state.guess.push(tileId);
  }
  return state;
}

export function clearGuess(state) {
  state.guess = [];
  return state;
}

export function shuffleTiles(state) {
  if (state.screen !== "play" || state.over) return state;
  const letters = state.tiles.map((t) => t.letter);
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    const tmp = letters[i];
    letters[i] = letters[j];
    letters[j] = tmp;
  }
  state.tiles = letters.map((letter, index) => ({ id: index, letter, used: false }));
  state.guess = [];
  state.feedback = { kind: "info", text: "Tiles shuffled — fresh eyes, fresh words." };
  return state;
}

export function useHint(state) {
  if (state.screen !== "play" || state.over) return state;
  if (state.hintUsed) {
    state.feedback = { kind: "info", text: "Hint already used this round." };
    return state;
  }
  if (state.score < HINT_COST) {
    state.feedback = { kind: "bad", text: `A hint costs ${HINT_COST} coins — you have ${state.score}.` };
    return state;
  }
  const options = spellableWords(state.category, state.tiles.map((t) => t.letter));
  if (options.length === 0) {
    state.feedback = { kind: "bad", text: "No word fits these tiles — skip this round!" };
    return state;
  }
  const answer = options[0];
  state.score -= HINT_COST;
  state.hintUsed = true;
  state.hintLetter = answer[0];
  state.feedback = {
    kind: "info",
    text: `Hint (−${HINT_COST}): a word for ${state.category.label} starts with “${answer[0]}”.`,
  };
  return state;
}

export function skipRound(state) {
  if (state.screen !== "play" || state.over) return state;
  state.streak = 0;
  state.feedback = { kind: "info", text: `Skipped — the answer was ${state.targetWord}.` };
  if (state.round >= TOTAL_ROUNDS) endGame(state);
  else nextRound(state);
  return state;
}

// Submit the built word. Returns 'sold' | 'tooshort' | 'notiles' | 'notword'.
export function submitGuess(state) {
  if (state.screen !== "play" || state.over) return "notiles";
  const word = currentGuess(state);
  state.guesses += 1;
  if (word.length < MIN_WORD_LENGTH) {
    state.feedback = { kind: "bad", text: `“${word || "…"}” is too short — words need ${MIN_WORD_LENGTH}+ letters.` };
    state.guess = [];
    return "tooshort";
  }
  const tileLetters = state.tiles.map((t) => t.letter);
  if (!canSpell(word, tileLetters)) {
    state.streak = 0;
    state.feedback = { kind: "bad", text: `“${word}” can't be spelled from these tiles.` };
    state.guess = [];
    return "notiles";
  }
  if (!state.category.words.includes(word)) {
    state.streak = 0;
    state.feedback = {
      kind: "bad",
      text: `“${word}” is a fine word — but the customer asked for ${state.category.label}.`,
    };
    state.guess = [];
    return "notword";
  }
  const breakdown = scoreWord(word, state.streak);
  const bonus = timeBonus(state.secondsLeft);
  const points = breakdown.total + bonus;
  state.score += points;
  state.correct += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.sold.push({ word, category: state.category.label, points, breakdown, timeBonus: bonus });
  const soldText = `SOLD! “${word}” for ${points} coins${state.streak > 1 ? ` — streak ×${state.streak}!` : ""}`;
  state.guess = [];
  if (state.round >= TOTAL_ROUNDS) {
    endGame(state);
  } else {
    nextRound(state);
    // nextRound writes its own "round N" note; the sale is the news the
    // player actually wants, so it wins the feedback slot.
    state.feedback = { kind: "good", text: soldText };
  }
  return "sold";
}

export function tick(state) {
  if (state.screen !== "play" || state.over || !state.timerRunning) return state;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    endGame(state);
  }
  return state;
}

export function endGame(state) {
  state.over = true;
  state.timerRunning = false;
  state.screen = "end";
  state.feedback = null;
  return state;
}

export function bestScoreKey() {
  return "letter-market-best";
}

export function loadBestScore(storage) {
  try {
    const raw = storage.getItem(bestScoreKey());
    const n = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(storage, score) {
  try {
    if (score > loadBestScore(storage)) storage.setItem(bestScoreKey(), String(score));
  } catch {
    // Private mode or no storage: best score is simply not kept.
  }
}
