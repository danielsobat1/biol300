// Spaced-repetition scheduling modelled on Anki's default (SM-2 based) settings.
//
// New cards go through learning steps (1 min, 10 min) before graduating to a
// day-based interval. Review cards grow their interval by the card's ease;
// "Again" sends a review card back through a 10-minute relearning step.

export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy

export interface CardState {
  type: "learning" | "review" | "relearning";
  step: number;     // index into the learning/relearning steps
  ease: number;     // interval multiplier, starts at 2.5, never below 1.3
  ivl: number;      // current interval in days (0 while learning a new card)
  due: number;      // ms timestamp
  reps: number;
  lapses: number;
}

const MIN = 60_000;
const DAY = 86_400_000;
const LEARN_STEPS = [1, 10];        // minutes
const RELEARN_STEPS = [10];         // minutes
const GRADUATING_IVL = 1;           // days
const EASY_IVL = 4;                 // days
const START_EASE = 2.5;
const MIN_EASE = 1.3;
export const LEARN_AHEAD = 20 * MIN; // learning cards due within this are shown early

export function newCardState(now: number): CardState {
  return { type: "learning", step: 0, ease: START_EASE, ivl: 0, due: now, reps: 0, lapses: 0 };
}

export function schedule(prev: CardState, rating: Rating, now: number): CardState {
  const s: CardState = { ...prev, reps: prev.reps + 1 };

  if (s.type === "learning" || s.type === "relearning") {
    const steps = s.type === "relearning" ? RELEARN_STEPS : LEARN_STEPS;
    const graduate = (days: number): CardState =>
      ({ ...s, type: "review", step: 0, ivl: days, due: now + days * DAY });

    if (rating === 1) return { ...s, step: 0, due: now + steps[0] * MIN };
    if (rating === 2) {
      const mins = s.step === 0 && steps.length > 1 ? (steps[0] + steps[1]) / 2 : steps[s.step];
      return { ...s, due: now + mins * MIN };
    }
    if (rating === 3) {
      if (s.step + 1 < steps.length) {
        return { ...s, step: s.step + 1, due: now + steps[s.step + 1] * MIN };
      }
      return graduate(s.type === "relearning" ? Math.max(1, s.ivl) : GRADUATING_IVL);
    }
    return graduate(s.type === "relearning" ? Math.max(1, s.ivl) + 1 : EASY_IVL);
  }

  // Review card
  if (rating === 1) {
    return {
      ...s, type: "relearning", step: 0, lapses: s.lapses + 1,
      ease: Math.max(MIN_EASE, s.ease - 0.2), ivl: 1,
      due: now + RELEARN_STEPS[0] * MIN,
    };
  }
  // As in Anki, each button always gives a longer interval than the one before.
  const hard = Math.max(s.ivl + 1, Math.round(s.ivl * 1.2));
  const good = Math.max(hard + 1, Math.round(s.ivl * s.ease));
  const easy = Math.max(good + 1, Math.round(s.ivl * s.ease * 1.3));
  const ivl = rating === 2 ? hard : rating === 3 ? good : easy;
  const ease = rating === 2 ? Math.max(MIN_EASE, s.ease - 0.15)
    : rating === 4 ? s.ease + 0.15 : s.ease;
  return { ...s, ease, ivl, due: now + ivl * DAY };
}

/** Short label for the time until `due`, like Anki's button captions. */
export function formatInterval(ms: number): string {
  const mins = ms / MIN;
  if (mins < 60) return `${Math.max(1, Math.round(mins))}m`;
  const hours = mins / 60;
  if (hours < 24) return `${Math.round(hours)}h`;
  const days = ms / DAY;
  if (days < 30) return `${Math.round(days)}d`;
  if (days < 365) return `${(days / 30).toFixed(1).replace(/\.0$/, "")}mo`;
  return `${(days / 365).toFixed(1).replace(/\.0$/, "")}y`;
}
