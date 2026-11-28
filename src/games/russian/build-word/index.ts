import type { GameStart } from '../../../types';
import { el, shuffle, wait } from '../../../utils';

const WORDS: [string, string][] = [
  ['КОТ', '🐱'], ['ДОМ', '🏠'], ['МЯЧ', '⚽'], ['СОВА', '🦉'], ['РЫБА', '🐟'],
  ['ЛУНА', '🌙'], ['ЛИСА', '🦊'], ['СЛОН', '🐘'], ['ЯБЛОКО', '🍎'], ['БАБОЧКА', '🦋'],
  ['МАШИНА', '🚗'], ['ЦВЕТОК', '🌸'], ['ЛОШАДЬ', '🐴'], ['ЗВЕЗДА', '⭐'],
];

const ROUNDS = 6;

const start: GameStart = (ctx) => {
  // слова от коротких к длинным
  const words = shuffle(WORDS).slice(0, ROUNDS).sort((a, b) => a[0].length - b[0].length);
  let index = 0;
  let mistakes = 0;

  const show = () => {
    const [word, emoji] = words[index];
    let filled = 0;

    const wrap = el('div', 'quiz');
    const dots = el(
      'div',
      'dots',
    );
    dots.append(...words.map((_, i) => el('span', 'dot' + (i < index ? ' done' : i === index ? ' now' : ''))));

    const q = el('div', 'quiz-question', 'Собери слово');
    const say = el('button', 'say-btn', '🔊');
    say.onclick = () => ctx.speak('Собери слово');
    q.append(say);

    const pic = el('div', 'big-emoji', emoji);
    const slots = el('div', 'slots');
    const slotEls = [...word].map(() => el('div', 'slot'));
    slots.append(...slotEls);
    const hint = el('div', 'hint', ' ');
    const tiles = el('div', 'tiles');

    shuffle([...word]).forEach((ch) => {
      const t = el('button', 'tile', ch);
      t.onclick = async () => {
        if (t.disabled) return;
        if (ch === word[filled]) {
          sound.correct();
          slotEls[filled].textContent = ch;
          slotEls[filled].classList.add('filled');
          t.disabled = true;
          t.classList.add('used');
          filled++;
          hint.textContent = ' ';
          if (filled === word.length) {
            hint.textContent = 'Молодец! 🎉';
            ctx.speak(word.toLowerCase());
            await wait(1400);
            index++;
            if (index >= words.length) ctx.finish(mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1);
            else show();
          }
        } else {
          sound.wrong();
          mistakes++;
          t.classList.add('shake');
          setTimeout(() => t.classList.remove('shake'), 400);
          hint.textContent = 'Ищи другую букву! 💪';
        }
      };
      tiles.append(t);
    });

    wrap.append(dots, q, pic, slots, hint, tiles);
    ctx.root.replaceChildren(wrap);
  };

  const { sound } = ctx;
  show();
};

export default start;
