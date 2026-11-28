export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = '',
  content?: string | Node,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (content !== undefined) e.append(content);
  return e;
}

export const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = <T>(a: T[]): T => a[rand(0, a.length - 1)];

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
