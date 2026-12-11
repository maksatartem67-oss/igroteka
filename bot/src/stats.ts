import type { SubjectGrades } from "./types.js";

/** Числовые оценки; «н», «зач» и т.п. в среднее не входят. */
export function numeric(s: SubjectGrades): number[] {
  return s.grades.map(g => Number(g.value.replace(",", "."))).filter(n => Number.isFinite(n));
}

export function average(s: SubjectGrades): number | null {
  const n = numeric(s);
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
}

export function overallAverage(all: SubjectGrades[]): number | null {
  const n = all.flatMap(numeric);
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
}
