import type { Game, GameMeta, GameStart } from './types';
import { subjects } from './subjects';

/**
 * Игры находятся автоматически: любая папка src/games/<предмет>/<игра>/
 * с файлами meta.ts и index.ts попадает в меню сама.
 * meta подгружается сразу (это пара строк), код игры — только по клику.
 */
const metas = import.meta.glob<GameMeta>('./games/*/*/meta.ts', { eager: true, import: 'default' });
const loaders = import.meta.glob<{ default: GameStart }>('./games/*/*/index.ts');

export const games: Game[] = Object.entries(metas)
  .map(([path, meta]) => {
    const dir = path.replace('/meta.ts', '');
    return {
      ...meta,
      id: dir.split('/').pop()!,
      load: loaders[dir + '/index.ts'],
    };
  })
  .filter((g) => g.load)
  .sort(
    (a, b) =>
      subjects.findIndex((s) => s.id === a.subject) - subjects.findIndex((s) => s.id === b.subject) ||
      (a.order ?? 100) - (b.order ?? 100),
  );

export const gameById = (id: string) => games.find((g) => g.id === id);
