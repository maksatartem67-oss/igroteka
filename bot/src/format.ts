import type { SubjectGrades } from "./types.js";
import { average, overallAverage } from "./stats.js";

const esc = (s: string) => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

function mark(avg: number | null): string {
  if (avg === null) return "⚪";
  return avg >= 4.5 ? "🟢" : avg >= 3.5 ? "🟡" : "🔴";
}
const fmt = (n: number | null) => (n === null ? "—" : n.toFixed(2));

/** Сводка: все предметы одним сообщением (HTML parse mode). */
export function summary(all: SubjectGrades[]): string {
  const lines = all.map(s => {
    const a = average(s);
    return `${mark(a)} <b>${esc(s.subject)}</b> — ${fmt(a)}\n      <code>${s.grades.map(g => g.value).join(" ") || "нет оценок"}</code>`;
  });
  return `📚 <b>Мои оценки</b>\n\n${lines.join("\n\n")}\n\n📊 Общий средний балл: <b>${fmt(overallAverage(all))}</b>`;
}

/** Подробно по одному предмету. */
export function subjectDetail(s: SubjectGrades): string {
  const rows = [...s.grades]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(g => `<code>${g.date.slice(8)}.${g.date.slice(5, 7)}</code>  <b>${esc(g.value)}</b>${g.kind ? "  " + esc(g.kind) : ""}`);
  return `${mark(average(s))} <b>${esc(s.subject)}</b>${s.teacher ? `\n👤 ${esc(s.teacher)}` : ""}\n` +
    `Средний балл: <b>${fmt(average(s))}</b>\n\n${rows.join("\n") || "Оценок пока нет"}`;
}
