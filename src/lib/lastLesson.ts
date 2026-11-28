import type { QuizQuestion, SupportedLanguage } from '@/types/study';

const KEY = 'studybud_last_lesson_v1';
export interface SavedLesson {
  material: string;
  explanation: string | null;
  quiz: QuizQuestion[] | null;
  revision: string | null;
  language: SupportedLanguage;
  savedAt: number;
}

export function saveLastLesson(lesson: Omit<SavedLesson, 'savedAt'>) {
  try {
    if (!lesson.explanation && !lesson.quiz && !lesson.revision) return;
    const data: SavedLesson = { ...lesson, material: lesson.material.slice(0, 30000), savedAt: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: ignore, saving is a bonus */
  }
}
export function loadLastLesson(): SavedLesson | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedLesson) : null;
  } catch {
    return null;
  }
}
export function clearLastLesson() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
