// scoring.js — how a sold word turns into points. Long words pay, rare
// letters pay, and selling several words in a row without a miss builds
// a streak multiplier. The breakdown is shown on every sale and on the
// end screen, so the player always knows why they scored what they did.

import { letterValue } from "./letters.js";

export const HINT_COST = 15;
export const SKIP_PENALTY = 0;
export const TOTAL_ROUNDS = 5;
export const TOTAL_SECONDS = 90;
export const MIN_WORD_LENGTH = 3;

export function scoreWord(word, streak) {
  const letters = word.split("");
  const letterPoints = letters.reduce((sum, l) => sum + letterValue(l), 0);
  const lengthPoints = word.length * 10;
  const longBonus = word.length >= 6 ? 20 : 0;
  const streakBonus = streak > 0 ? streak * 5 : 0;
  const total = letterPoints + lengthPoints + longBonus + streakBonus;
  return { letterPoints, lengthPoints, longBonus, streakBonus, total };
}

// Seconds left when a word is sold add a small time bonus, so fast
// play pays: 1 point per 5 seconds still on the clock.
export function timeBonus(secondsLeft) {
  return Math.floor(secondsLeft / 5);
}

// A rank title for the final score, shown on the end screen.
export function rankForScore(score) {
  if (score >= 400) return { title: "MARKET LEGEND", blurb: "The whole market knows your name." };
  if (score >= 300) return { title: "MASTER MERCHANT", blurb: "Your stall never has a quiet minute." };
  if (score >= 200) return { title: "SHARP TRADER", blurb: "Quick eyes, quick words, good coins." };
  if (score >= 120) return { title: "STALL KEEPER", blurb: "A solid day at the market." };
  if (score >= 60) return { title: "WORD APPRENTICE", blurb: "The customers are warming to you." };
  return { title: "FIRST-DAY SELLER", blurb: "Every legend starts with one word." };
}
