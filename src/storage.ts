const KEY = 'igroteka:stars';

function read(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export const getStars = (id: string) => read()[id] ?? 0;
export const totalStars = () => Object.values(read()).reduce((a, b) => a + b, 0);

/** Сохраняем лучший результат. */
export function saveStars(id: string, stars: number) {
  const all = read();
  if (stars > (all[id] ?? 0)) {
    all[id] = stars;
    try {
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      /* приватный режим — не страшно */
    }
  }
}
