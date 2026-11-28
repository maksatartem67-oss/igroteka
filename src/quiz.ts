import type { GameContext } from './types';
import { el, wait } from './utils';

export interface QuizOption {
  label: string;
  correct: boolean;
}

export interface QuizRound {
  /** То, что показываем сверху: текст или готовый элемент */
  prompt: string | HTMLElement;
  /** Что произнести голосом по кнопке 🔊 */
  say?: string;
  /** Подпись-вопрос над заданием */
  question?: string;
  options: QuizOption[];
}

/** Универсальная игра «выбери правильный ответ». На ней сделано большинство простых игр. */
export function runQuiz(ctx: GameContext, rounds: QuizRound[]) {
  const { root, sound } = ctx;
  let index = 0;
  let mistakes = 0;

  const wrap = el('div', 'quiz');
  const dots = el('div', 'dots');
  const stage = el('div', 'quiz-stage');
  root.replaceChildren(wrap);
  wrap.append(dots, stage);

  const renderDots = () => {
    dots.replaceChildren(
      ...rounds.map((_, i) => el('span', 'dot' + (i < index ? ' done' : i === index ? ' now' : ''))),
    );
  };

  const show = () => {
    renderDots();
    const r = rounds[index];
    let failedThisRound = false;
    stage.replaceChildren();

    if (r.question) {
      const q = el('div', 'quiz-question', r.question);
      const say = el('button', 'say-btn', '🔊');
      say.setAttribute('aria-label', 'Озвучить задание');
      say.onclick = () => ctx.speak(r.say ?? r.question!);
      q.append(say);
      stage.append(q);
    }

    const prompt = el('div', 'quiz-prompt');
    prompt.append(r.prompt);
    const hint = el('div', 'hint', ' ');
    const opts = el('div', 'options');

    r.options.forEach((o) => {
      const b = el('button', 'opt', o.label);
      b.onclick = async () => {
        if (b.disabled) return;
        if (o.correct) {
          sound.correct();
          b.classList.add('right');
          opts.querySelectorAll('button').forEach((x) => (x.disabled = true));
          hint.textContent = ['Молодец! 🎉', 'Верно! ⭐', 'Отлично! 👏'][index % 3];
          await wait(900);
          index++;
          if (index >= rounds.length) {
            renderDots();
            ctx.finish(mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
          } else show();
        } else {
          sound.wrong();
          if (!failedThisRound) {
            failedThisRound = true;
            mistakes++;
          }
          b.disabled = true;
          b.classList.add('wrong');
          hint.textContent = 'Попробуй ещё! 💪';
        }
      };
      opts.append(b);
    });

    stage.append(prompt, hint, opts);
    if (r.say) ctx.speak(r.say);
  };

  show();
}
