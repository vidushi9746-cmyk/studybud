/**
 * Turns what a student SAID ("option b", "the second one", "photosynthesis") into an option index.
 * Returns null when it is not clear, so we ask again rather than guess.
 */
const LETTER_WORDS: Record<string, number> = {
  a: 0, ay: 0, eh: 0, alpha: 0,
  b: 1, be: 1, bee: 1, bravo: 1,
  c: 2, see: 2, sea: 2, cee: 2, charlie: 2,
  d: 3, dee: 3, delta: 3,
};
const ORDINALS: Record<string, number> = {
  first: 0, one: 0, '1': 0, '1st': 0,
  second: 1, two: 1, to: 1, too: 1, '2': 1, '2nd': 1,
  third: 2, three: 2, '3': 2, '3rd': 2,
  fourth: 3, four: 3, for: 3, '4': 3, '4th': 3, last: 3,
};
const STOP = new Set(['the', 'a', 'an', 'of', 'is', 'it', 'to', 'and', 'in', 'on', 'that', 'this', 'i', 'think', 'answer', 'option', 'choice']);

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function matchSpokenAnswer(transcript: string, options: string[]): number | null {
  const words = tokens(transcript);
  if (words.length === 0) return null;
  const cue = new Set(['option', 'answer', 'choice', 'letter', 'number', 'select', 'pick']);
  // 1. "option b", "answer two", "letter c"
  for (let i = 0; i < words.length - 1; i++) {
    if (cue.has(words[i])) {
      const w = words[i + 1];
      if (w in LETTER_WORDS) return LETTER_WORDS[w];
      if (w in ORDINALS) return ORDINALS[w];
    }
  }
  // 2. A bare letter / number / ordinal ("b", "second", "the third one")
  let core = words.filter((w) => !STOP.has(w) || w === 'a');
  // "the second one": here "one" is just a noun, so the ordinal word wins
  const WORD_ORD = ['first', 'second', 'third', 'fourth', 'last'];
  if (core.some((w) => WORD_ORD.includes(w))) core = core.filter((w) => WORD_ORD.includes(w));
  if (core.length <= 2) {
    const picks = new Set<number>();
    for (const w of core) {
      if (w in ORDINALS) picks.add(ORDINALS[w]);
      else if (w in LETTER_WORDS && (core.length === 1 || w.length === 1)) picks.add(LETTER_WORDS[w]);
    }
    if (picks.size === 1) return [...picks][0];
  }
  // 3. They said the answer itself: pick the option sharing most words, only if clearly best
  const said = new Set(words.filter((w) => !STOP.has(w)));
  if (said.size === 0) return null;
  const scores = options.map((opt) => {
    const t = tokens(opt).filter((w) => !STOP.has(w));
    if (t.length === 0) return 0;
    const hit = t.filter((w) => said.has(w)).length;
    return hit / Math.max(t.length, said.size);
  });
  const best = Math.max(...scores);
  const second = [...scores].sort((x, y) => y - x)[1] ?? 0;
  if (best >= 0.5 && best - second >= 0.2) return scores.indexOf(best);
  return null;
}
