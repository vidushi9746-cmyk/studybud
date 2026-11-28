import type { QuizHistoryItem, StudySessionItem, WeakConceptEntry } from '@/types/study';

export interface ShareOptions {
  name: string;
  days: boolean;
  scores: boolean;
  topics: boolean;
  concepts: boolean;
}
export interface ReportData {
  n: string; // first name or nickname (optional)
  at: number; // when the report was made
  days?: { label: string; done: boolean }[];
  scores?: { t: string; s: number; o: number; d: number }[]; // title, score, out of, date
  topics?: string[];
  concepts?: string[];
}

/** Collects only what the student ticked. Nothing else ever leaves the report. */
export function buildReportData(
  opts: ShareOptions,
  quizHistory: QuizHistoryItem[],
  studyHistory: StudySessionItem[],
  weak: WeakConceptEntry[]
): ReportData {
  const data: ReportData = { n: opts.name.trim().slice(0, 40), at: Date.now() };
  if (opts.days) {
    const active = new Set([...quizHistory, ...studyHistory].map((x) => new Date(x.timestamp).toDateString()));
    data.days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { label: d.toLocaleDateString(undefined, { weekday: 'long' }), done: active.has(d.toDateString()) };
    });
  }
  if (opts.scores) {
    data.scores = [...quizHistory]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 8)
      .map((q) => ({ t: q.materialTitle.slice(0, 60), s: q.score, o: q.total, d: q.timestamp }));
  }
  if (opts.topics) {
    data.topics = [...new Set(studyHistory.slice(0, 20).map((s) => s.materialSnippet.replace(/\s+/g, ' ').slice(0, 60)))].slice(0, 6);
  }
  if (opts.concepts) {
    data.concepts = weak.slice(0, 8).map((w) => w.concept);
  }
  return data;
}

export function reportToText(r: ReportData): string {
  const who = r.n ? `${r.n}'s` : 'My';
  const lines: string[] = [`${who} StudyBud progress`, `Made on ${new Date(r.at).toLocaleDateString()}`, ''];
  if (r.days) {
    const n = r.days.filter((d) => d.done).length;
    lines.push(`Study days in the last 7 days: ${n} of 7`);
    lines.push(r.days.map((d) => `${d.label}: ${d.done ? 'studied' : 'rest'}`).join('; '), '');
  }
  if (r.scores) {
    lines.push('Recent quizzes:');
    if (r.scores.length === 0) lines.push('- None yet');
    r.scores.forEach((q) => lines.push(`- ${q.t}: ${q.s} out of ${q.o} (${new Date(q.d).toLocaleDateString()})`));
    lines.push('');
  }
  if (r.topics) {
    lines.push('Things studied recently:');
    if (r.topics.length === 0) lines.push('- None yet');
    r.topics.forEach((t) => lines.push(`- ${t}`));
    lines.push('');
  }
  if (r.concepts) {
    lines.push('Ideas to practise a little more:');
    if (r.concepts.length === 0) lines.push('- Nothing at the moment. Great work.');
    r.concepts.forEach((c) => lines.push(`- ${c}`));
    lines.push('');
  }
  lines.push('This summary was shared by the student. It does not include their notes or answers.');
  return lines.join('\n');
}

// The link keeps the report in the part after "#", which browsers never send to any server.
export function encodeReport(r: ReportData): string {
  const bytes = new TextEncoder().encode(JSON.stringify(r));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeReport(s: string): ReportData | null {
  try {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof obj !== 'object' || obj === null || typeof obj.at !== 'number') return null;
    // Only keep the fields we know, as strings/numbers, so a tampered link cannot inject anything odd
    const clean: ReportData = { n: String(obj.n ?? '').slice(0, 40), at: obj.at };
    if (Array.isArray(obj.days)) clean.days = obj.days.slice(0, 7).map((d: any) => ({ label: String(d.label).slice(0, 20), done: !!d.done }));
    if (Array.isArray(obj.scores)) clean.scores = obj.scores.slice(0, 8).map((q: any) => ({ t: String(q.t).slice(0, 60), s: Number(q.s) || 0, o: Number(q.o) || 0, d: Number(q.d) || 0 }));
    if (Array.isArray(obj.topics)) clean.topics = obj.topics.slice(0, 6).map((t: any) => String(t).slice(0, 60));
    if (Array.isArray(obj.concepts)) clean.concepts = obj.concepts.slice(0, 8).map((t: any) => String(t).slice(0, 60));
    return clean;
  } catch {
    return null;
  }
}
