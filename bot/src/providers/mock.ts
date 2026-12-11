import type { GradeProvider, SubjectGrades } from "../types.js";

const data: SubjectGrades[] = [
  { subject: "Математика", teacher: "Иванова А.", grades: [
    { value: "5", date: "2026-12-01", kind: "Контрольная" },
    { value: "4", date: "2026-12-04" },
    { value: "5", date: "2026-12-09" },
  ]},
  { subject: "Информатика", teacher: "Сериков Н.", grades: [
    { value: "5", date: "2026-11-28", kind: "Практика" },
    { value: "5", date: "2026-12-05" },
  ]},
  { subject: "Английский язык", grades: [
    { value: "3", date: "2026-11-30" },
    { value: "4", date: "2026-12-07" },
    { value: "н", date: "2026-12-08" },
  ]},
];

export const mockProvider: GradeProvider = {
  async fetchAll() { return data; },
};
