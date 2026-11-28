export type SubjectId = 'math' | 'russian' | 'logic' | 'world' | 'english';

export interface Subject {
  id: SubjectId;
  title: string;
  icon: string;
  color: string;
}

/** Описание игры — лежит в meta.ts рядом с игрой. */
export interface GameMeta {
  title: string;
  subject: SubjectId;
  /** Например «1–2 кл.» */
  grades: string;
  icon: string;
  /** Необязательно: свой цвет карточки (иначе цвет предмета) */
  color?: string;
  /** Необязательно: порядок внутри папки */
  order?: number;
}

export interface Sound {
  click(): void;
  correct(): void;
  wrong(): void;
  win(): void;
}

/** Всё, что оболочка даёт игре. */
export interface GameContext {
  root: HTMLElement;
  sound: Sound;
  speak(text: string): void;
  /** Показать экран награды (1–3 звезды). */
  finish(stars: number): void;
}

/** Игра — это функция, которая рисует себя в ctx.root. */
export type GameStart = (ctx: GameContext) => void;

export interface Game extends GameMeta {
  id: string;
  load: () => Promise<{ default: GameStart }>;
}
