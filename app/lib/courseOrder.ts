// The order chapters are taught in. Ch. 14 (experimental design) comes last,
// after the linear-model chapters. Every "I have covered up to" filter uses
// this order, so moving a chapter only needs a change here.
export const COURSE_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 14];

const RANK = new Map(COURSE_ORDER.map((ch, i) => [ch, i]));

/** Position of a chapter in the course (unknown chapters sort last). */
export function courseRank(chapter: number): number {
  return RANK.get(chapter) ?? COURSE_ORDER.length + chapter;
}

/** True when `chapter` has been taught by the time the class reaches `upTo`. */
export function isCovered(chapter: number, upTo: number): boolean {
  return courseRank(chapter) <= courseRank(upTo);
}

/** Sort helper: course order. */
export function byCourseOrder(a: number, b: number): number {
  return courseRank(a) - courseRank(b);
}

/** The last chapter of the course. */
export const LAST_CHAPTER = COURSE_ORDER[COURSE_ORDER.length - 1];

/** Compact label for a set of chapters, e.g. "Ch. 1–13, 15–18". Runs follow course order. */
export function chapterRangeLabel(chapters: number[]): string {
  const sorted = [...chapters].sort(byCourseOrder);
  if (sorted.length === 0) return "No chapters";
  const runs: string[] = [];
  let start = sorted[0], prev = sorted[0];
  const push = () => runs.push(start === prev ? `${start}` : `${start}–${prev}`);
  for (const ch of sorted.slice(1)) {
    if (ch === prev + 1 && courseRank(ch) === courseRank(prev) + 1) { prev = ch; continue; }
    push(); start = prev = ch;
  }
  push();
  return `Ch. ${runs.join(", ")}`;
}
