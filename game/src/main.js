// main.js — boots Letter Market: wires clicks and keys to the state
// machine, runs the clock, and re-renders after every move. The ?shot=
// query starts a fixed demo state (start, play or end) so the game's
// screenshots are real renders of its own code, with the clock paused.

import {
  newGame,
  startGame,
  toggleTile,
  clearGuess,
  shuffleTiles,
  useHint,
  skipRound,
  submitGuess,
  tick,
  currentGuess,
  loadBestScore,
  saveBestScore,
} from "./game.js";
import { spellableWords } from "./letters.js";
import { render } from "./render.js";
import {
  playClick,
  playSold,
  playWrong,
  playWin,
  playTick,
  toggleMute,
} from "./audio.js";

const app = document.getElementById("app");
const state = newGame();
let best = loadBestScore(window.localStorage);
let isNewBest = false;
let timerId = null;
let demoMode = false;

function draw() {
  render(app, state, best, isNewBest);
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(() => {
    const before = state.secondsLeft;
    tick(state);
    if (state.screen === "end") {
      stopTimer();
      finishGame();
    } else {
      if (state.secondsLeft <= 10 && state.secondsLeft !== before) playTick();
      draw();
    }
  }, 1000);
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function beginGame() {
  isNewBest = false;
  startGame(state);
  draw();
  if (!demoMode) startTimer();
}

function finishGame() {
  saveBestScore(window.localStorage, state.score);
  const newBest = loadBestScore(window.localStorage);
  isNewBest = state.score > 0 && newBest === state.score && state.score > 0;
  best = newBest;
  playWin();
  draw();
}

function act(action, tileId) {
  if (action === "start") {
    playClick();
    beginGame();
    return;
  }
  if (action === "mute") {
    toggleMute();
    draw();
    return;
  }
  if (state.screen !== "play" || state.over) return;
  if (action === "tile") {
    playClick();
    toggleTile(state, tileId);
  } else if (action === "clear") {
    playClick();
    clearGuess(state);
  } else if (action === "shuffle") {
    playClick();
    shuffleTiles(state);
  } else if (action === "hint") {
    useHint(state);
    playClick();
  } else if (action === "skip") {
    playClick();
    skipRound(state);
    if (state.screen === "end") finishGame();
  } else if (action === "sell") {
    const result = submitGuess(state);
    if (result === "sold") playSold();
    else playWrong();
    if (state.screen === "end") finishGame();
  }
  draw();
}

app.addEventListener("click", (event) => {
  const tile = event.target.closest("[data-tile]");
  if (tile) {
    act("tile", parseInt(tile.dataset.tile, 10));
    return;
  }
  const button = event.target.closest("[data-action]");
  if (button && !button.disabled) act(button.dataset.action);
});

document.addEventListener("keydown", (event) => {
  if (state.screen !== "play" || state.over) {
    if (event.key === "Enter" && state.screen !== "play") act("start");
    return;
  }
  if (event.key === "Enter") {
    act("sell");
    return;
  }
  if (event.key === "Backspace") {
    event.preventDefault();
    act("clear");
    return;
  }
  const letter = event.key.toUpperCase();
  if (/^[A-Z]$/.test(letter)) {
    const tile = state.tiles.find((t) => t.letter === letter && !state.guess.includes(t.id));
    if (tile) act("tile", tile.id);
  }
});

// --- Screenshot demo states: real play through the real game logic,
// with a fixed seed and the clock paused, so each shot is a true render.
function demoPlay() {
  demoMode = true;
  startGame(state, 20261203);
  // Sell two genuine words from the dealt racks, exactly as a player would.
  for (let sold = 0; sold < 2; sold++) {
    const options = spellableWords(state.category, state.tiles.map((t) => t.letter));
    if (options.length === 0) break;
    const word = options[0];
    for (const letter of word) {
      const tile = state.tiles.find((t) => t.letter === letter && !state.guess.includes(t.id));
      if (tile) toggleTile(state, tile.id);
    }
    if (currentGuess(state) !== word) break;
    submitGuess(state);
    if (state.screen !== "play") break;
  }
  // Start a third word, half-built, so the shot shows a guess in progress.
  if (state.screen === "play") {
    const options = spellableWords(state.category, state.tiles.map((t) => t.letter));
    const word = options[0] || state.targetWord;
    const take = Math.min(3, word.length);
    for (let i = 0; i < take; i++) {
      const tile = state.tiles.find((t) => t.letter === word[i] && !state.guess.includes(t.id));
      if (tile) toggleTile(state, tile.id);
    }
    state.secondsLeft = 63;
    state.feedback = { kind: "info", text: "Nice — keep going, the customer is waiting!" };
  }
  draw();
}

function demoEnd() {
  demoMode = true;
  startGame(state, 20261203);
  // Play all five rounds for real, selling the first fitting word each time.
  while (state.screen === "play") {
    const options = spellableWords(state.category, state.tiles.map((t) => t.letter));
    if (options.length === 0) {
      skipRound(state);
      continue;
    }
    const word = options[0];
    for (const letter of word) {
      const tile = state.tiles.find((t) => t.letter === letter && !state.guess.includes(t.id));
      if (tile) toggleTile(state, tile.id);
    }
    submitGuess(state);
  }
  best = Math.max(best, state.score);
  isNewBest = state.score > 0;
  draw();
}

const shot = new URLSearchParams(window.location.search).get("shot");
if (shot === "play") demoPlay();
else if (shot === "end") demoEnd();
else draw();
