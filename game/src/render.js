// render.js — draws every screen of Letter Market into #app: the
// how-to-play start screen, the market stall in play, and the end-of-day
// tally. Big type, one clear job per screen, so each screenshot reads
// at a glance even when shrunk.

import { TOTAL_ROUNDS, currentGuess } from "./game.js";
import { rankForScore } from "./scoring.js";
import { isMuted } from "./audio.js";

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function feedbackHtml(feedback) {
  if (!feedback) return `<div class="feedback empty">&nbsp;</div>`;
  return `<div class="feedback ${feedback.kind}">${esc(feedback.text)}</div>`;
}

function soundButton() {
  return `<button class="icon-btn" data-action="mute" title="Sound on/off">${isMuted() ? "🔇 Muted" : "🔊 Sound on"}</button>`;
}

export function renderStart(app, state, best) {
  app.innerHTML = `
  <header class="topbar">
    <div class="brand">🛍️ LETTER MARKET</div>
    ${soundButton()}
  </header>
  <main class="start">
    <p class="kicker">A WORD GAME PEOPLE WANT TO PLAY</p>
    <h1>Spell what the<br>customer wants.</h1>
    <p class="tagline">Every customer asks for a kind of word. Your tiles hold the
    letters. Sell them the right word before the clock runs out.</p>
    <section class="howto">
      <h2>HOW TO PLAY</h2>
      <ol>
        <li><b>Read the customer.</b> The card shows a clue — FRUIT, ANIMAL, SPORT…</li>
        <li><b>Tap your tiles</b> to spell a word that fits the clue. Only your 7 tiles count.</li>
        <li><b>Press SELL.</b> Long words pay more, rare letters pay more, and selling
        word after word without a miss builds your streak.</li>
      </ol>
      <p class="rules-line">🕐 ${TOTAL_ROUNDS} customers · 90 seconds on the clock · Hint costs 15 coins ·
      wrong word breaks your streak · keyboard works too: type letters, Enter to sell.</p>
    </section>
    <button class="big-btn" data-action="start">OPEN THE MARKET →</button>
    ${best > 0 ? `<p class="best">🏆 Your best day so far: <b>${best} coins</b></p>` : `<p class="best">First day at the market? Your best score will live here.</p>`}
  </main>
  <footer class="foot">No install · No network · Just words — Letter Market</footer>`;
}

export function renderPlay(app, state) {
  const guess = currentGuess(state);
  const tilesHtml = state.tiles
    .map((tile) => {
      const picked = state.guess.includes(tile.id);
      return `<button class="tile${picked ? " picked" : ""}" data-tile="${tile.id}" ${picked ? "disabled" : ""}>${tile.letter}</button>`;
    })
    .join("");
  const soldHtml = state.sold.length
    ? state.sold
        .map((s) => `<li><span class="sold-word">${esc(s.word)}</span><span class="sold-cat">${esc(s.category)}</span><span class="sold-pts">+${s.points}</span></li>`)
        .join("")
    : `<li class="sold-none">Nothing sold yet — your first word is waiting.</li>`;
  const clockClass = state.secondsLeft <= 15 ? "clock danger" : "clock";
  app.innerHTML = `
  <header class="topbar">
    <div class="brand">🛍️ LETTER MARKET</div>
    <div class="hud">
      <span class="hud-item">ROUND <b>${state.round}/${TOTAL_ROUNDS}</b></span>
      <span class="hud-item">SCORE <b>${state.score}</b></span>
      <span class="hud-item">STREAK <b>🔥 ${state.streak}</b></span>
      <span class="${clockClass}">⏱ ${fmtClock(state.secondsLeft)}</span>
    </div>
    ${soundButton()}
  </header>
  <main class="play">
    <section class="customer">
      <div class="customer-emoji">${state.category.emoji}</div>
      <div class="customer-text">
        <p class="customer-says">CUSTOMER ${state.round} ASKS FOR…</p>
        <h2>${esc(state.category.label)}</h2>
        <p class="customer-clue">${esc(state.category.clue)}</p>
      </div>
      <div class="customer-want">WANTS<br><b>1 word</b></div>
    </section>
    ${feedbackHtml(state.feedback)}
    <div class="guess-row">
      <div class="guess-box" aria-label="Your word">${guess ? esc(guess) : `<span class="guess-hint">tap tiles to spell a word…</span>`}</div>
      <button class="sell-btn" data-action="sell" ${guess.length < 3 ? "disabled" : ""}>SELL ✓</button>
    </div>
    <div class="tiles">${tilesHtml}</div>
    <div class="tools">
      <button data-action="clear">✕ Clear</button>
      <button data-action="shuffle">🔀 Shuffle tiles</button>
      <button data-action="hint" ${state.hintUsed ? "disabled" : ""}>💡 Hint −15${state.hintLetter ? ` · starts with “${state.hintLetter}”` : ""}</button>
      <button data-action="skip">Skip customer →</button>
    </div>
    <section class="sold-panel">
      <h3>🧾 SOLD TODAY (${state.sold.length})</h3>
      <ul class="sold-list">${soldHtml}</ul>
    </section>
  </main>
  <footer class="foot">Type letters on your keyboard · Enter sells · Backspace clears</footer>`;
}

export function renderEnd(app, state, best, isNewBest) {
  const rank = rankForScore(state.score);
  const bestWord = state.sold.reduce((bestSoFar, s) => (s.points > (bestSoFar?.points || 0) ? s : bestSoFar), null);
  const accuracy = state.guesses > 0 ? Math.round((state.correct / state.guesses) * 100) : 0;
  const soldHtml = state.sold.length
    ? state.sold
        .map((s) => `<li><span class="sold-word">${esc(s.word)}</span><span class="sold-cat">${esc(s.category)}</span><span class="sold-pts">+${s.points}</span></li>`)
        .join("")
    : `<li class="sold-none">No sales today — the customers went home hungry.</li>`;
  app.innerHTML = `
  <header class="topbar">
    <div class="brand">🛍️ LETTER MARKET</div>
    ${soundButton()}
  </header>
  <main class="end">
    <p class="kicker">THE MARKET CLOSES · DAY OVER</p>
    <h1>${esc(rank.title)}</h1>
    <p class="tagline">${esc(rank.blurb)}</p>
    <div class="scoreboard">
      <div class="score-main"><span class="score-label">TOTAL COINS</span><span class="score-number">${state.score}</span>${isNewBest ? `<span class="new-best">★ NEW BEST! ★</span>` : `<span class="score-sub">Best: ${best} coins</span>`}</div>
      <div class="score-stats">
        <div><b>${state.sold.length}</b><span>words sold</span></div>
        <div><b>${accuracy}%</b><span>accuracy</span></div>
        <div><b>🔥 ${state.bestStreak}</b><span>best streak</span></div>
        <div><b>${bestWord ? esc(bestWord.word) : "—"}</b><span>best word${bestWord ? ` (+${bestWord.points})` : ""}</span></div>
      </div>
    </div>
    <section class="sold-panel">
      <h3>🧾 TODAY'S SALES</h3>
      <ul class="sold-list">${soldHtml}</ul>
    </section>
    <button class="big-btn" data-action="start">PLAY AGAIN →</button>
    <p class="best">Tip: long words pay more, rare letters pay more, and a streak multiplies your luck.</p>
  </main>
  <footer class="foot">No install · No network · Just words — Letter Market</footer>`;
}

export function render(app, state, best, isNewBest) {
  if (state.screen === "start") renderStart(app, state, best);
  else if (state.screen === "end") renderEnd(app, state, best, isNewBest);
  else renderPlay(app, state);
}
