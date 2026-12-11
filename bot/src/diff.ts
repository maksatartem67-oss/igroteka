import type { SubjectGrades } from "./types.js";

export interface NewGrade { subject: string; value: string; date: string; kind?: string }

const key = (subject: string, g: { value: string; date: string; kind?: string }) =>
  `${subject}|${g.date}|${g.value}|${g.kind ?? ""}`;

/** Что появилось в `next` по сравнению с `prev` (с учётом одинаковых оценок в один день). */
export function newGrades(prev: SubjectGrades[], next: SubjectGrades[]): NewGrade[] {
  const seen = new Map<string, number>();
  for (const s of prev) for (const g of s.grades) seen.set(key(s.subject, g), (seen.get(key(s.subject, g)) ?? 0) + 1);
  const out: NewGrade[] = [];
  for (const s of next) for (const g of s.grades) {
    const k = key(s.subject, g), n = seen.get(k) ?? 0;
    if (n > 0) seen.set(k, n - 1);
    else out.push({ subject: s.subject, value: g.value, date: g.date, kind: g.kind });
  }
  return out;
}
