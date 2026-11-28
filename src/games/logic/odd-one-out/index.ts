import type { GameStart } from '../../../types';
import { runQuiz, type QuizRound } from '../../../quiz';
import { el, pick, shuffle } from '../../../utils';

const GROUPS: Record<string, string[]> = {
  фрукты: ['🍎', '🍌', '🍇', '🍓', '🍒', '🍊'],
  овощи: ['🥕', '🥦', '🌽', '🍅', '🥒', '🍆'],
  животные: ['🐶', '🐱', '🐰', '🐻', '🦊', '🐼'],
  птицы: ['🦉', '🐧', '🦆', '🐓', '🦜', '🦅'],
  транспорт: ['🚗', '🚌', '🚲', '🚂', '✈️', '🚀'],
  морские: ['🐟', '🐙', '🐳', '🦀', '🐬', '🦈'],
  одежда: ['👕', '👖', '🧦', '🧢', '👗', '🧤'],
};

const start: GameStart = (ctx) => {
  const names = Object.keys(GROUPS);
  const rounds: QuizRound[] = Array.from({ length: 8 }, () => {
    const [main, other] = shuffle(names);
    const items = shuffle(GROUPS[main]).slice(0, 3);
    const odd = pick(GROUPS[other]);

    return {
      question: 'Какой предмет лишний?',
      prompt: el('div', 'big-emoji', '🤔'),
      options: shuffle([
        ...items.map((e) => ({ label: e, correct: false })),
        { label: odd, correct: true },
      ]),
    };
  });
  runQuiz(ctx, rounds);
};

export default start;
