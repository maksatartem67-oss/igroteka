import type { GameStart } from '../../../types';
import { runQuiz, type QuizRound } from '../../../quiz';
import { el, pick, shuffle } from '../../../utils';

const FRUITS = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍊', '🍐', '🍉'];

const start: GameStart = (ctx) => {
  const rounds: QuizRound[] = Array.from({ length: 8 }, (_, i) => {
    // чем дальше, тем больше предметов
    const n = Math.min(10, 1 + i + Math.floor(Math.random() * 2));
    const fruit = pick(FRUITS);

    const wrong = new Set<number>();
    while (wrong.size < 3) {
      const w = n + pick([-2, -1, 1, 2, 3]);
      if (w >= 1 && w !== n) wrong.add(w);
    }

    const box = el('div', 'fruit-box');
    for (let k = 0; k < n; k++) box.append(el('span', 'fruit', fruit));

    return {
      question: 'Сколько здесь фруктов?',
      prompt: box,
      options: shuffle([
        { label: String(n), correct: true },
        ...[...wrong].map((w) => ({ label: String(w), correct: false })),
      ]),
    };
  });
  runQuiz(ctx, rounds);
};

export default start;
