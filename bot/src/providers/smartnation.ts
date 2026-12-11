import type { Credentials, GradeProvider, SubjectGrades } from "../types.js";

/**
 * Клиент smartnation.kz.
 * TODO: реализовать по HAR-записи / скриншотам:
 *  1. вход по логину и паролю → токен/cookie
 *  2. список предметов
 *  3. оценки по каждому предмету → SubjectGrades[]
 * Пароль нигде не логируем и не сохраняем в открытом виде.
 */
export const smartnationProvider: GradeProvider = {
  async fetchAll(_creds: Credentials): Promise<SubjectGrades[]> {
    throw new Error("Клиент Smartnation ещё не реализован: нужна HAR-запись входа и страницы оценок");
  },
};
