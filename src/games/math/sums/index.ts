import type { GameStart } from '../../../types';
import { runQuiz, type QuizRound } from '../../../quiz';
import { el, pick, rand, shuffle } from '../../../utils';

const start: GameStart = (ctx) => {
  const rounds: QuizRound[] = Array.from({ length: 10 }, (_, i) => {
    const max = i < 5 ? 10 : 20; // сначала в пределах 10, потом до 20
    let a: number, b: number, text: string, answer: number;

    if (Math.random() < 0.6) {
      a = rand(1, max - 1);
      b = rand(1, max - a);
      answer = a + b;
      text = `${a} + ${b} = ?`;
    } else {
      a = rand(2, max);
      b = rand(1, a - 1);
      answer = a - b;
      text = `${a} − ${b} = ?`;
    }

    const wrong = new Set<number>();
    while (wrong.size < 3) {
      const w = answer + pick([-3, -2, -1, 1, 2, 3]);
      if (w >= 0 && w !== answer) wrong.add(w);
    }

    return {
      question: 'Реши пример',
      say: text.replace('+', 'плюс').replace('−', 'минус').replace('= ?', 'равно сколько?'),
      prompt: el('div', 'big-sum', text),
      options: shuffle([
        { label: String(answer), correct: true },
        ...[...wrong].map((w) => ({ label: String(w), correct: false })),
      ]),
    };
  });
  runQuiz(ctx, rounds);
};

export default start;
