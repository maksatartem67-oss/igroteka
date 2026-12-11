export interface Grade {
  /** Оценка как показана в журнале: 5, 4, "н", "зач" ... */
  value: string;
  /** ISO-дата, когда выставлена */
  date: string;
  /** Тип работы: контрольная, ответ на уроке и т.п. */
  kind?: string;
  /** Вес/коэффициент, если есть */
  weight?: number;
}

export interface SubjectGrades {
  subject: string;
  teacher?: string;
  grades: Grade[];
}

export interface Credentials {
  login: string;
  password: string;
}

/** Всё, что нужно боту от «источника оценок». Реальная реализация — providers/smartnation.ts */
export interface GradeProvider {
  fetchAll(creds: Credentials): Promise<SubjectGrades[]>;
}
