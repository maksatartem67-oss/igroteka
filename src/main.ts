import '@fontsource/nunito/cyrillic-700.css';
import '@fontsource/nunito/cyrillic-900.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-900.css';
import './style.css';

import { games, gameById } from './registry';
import { subjects, subjectById } from './subjects';
import { getStars, saveStars, totalStars } from './storage';
import { isMuted, setMuted, sound, speak } from './audio';
import { el } from './utils';
import type { Game } from './types';

const app = document.getElementById('app')!;

// ---------- Главная: папки + сетка игр ----------

function stars(n: number, total = 3) {
  return '★'.repeat(n) + '☆'.repeat(total - n);
}

function renderHome(subjectId: string | null) {
  document.title = 'Игротека — развивающие игры для детей';
  const page = el('div', 'page');

  const top = el('header', 'top');
  const logo = el('a', 'logo');
  logo.href = '#/';
  logo.append(el('span', 'logo-emoji', '🎈'), el('span', '', 'Игротека'));
  top.append(logo, el('div', 'total', `⭐ ${totalStars()}`));

  // Папки: «Все игры» + по одной на предмет
  const folders = el('nav', 'folders');
  const mkFolder = (href: string, icon: string, title: string, count: number, color: string, active: boolean) => {
    const a = el('a', 'folder' + (active ? ' active' : '') + (count === 0 ? ' empty' : ''));
    a.href = href;
    a.style.setProperty('--c', color);
    a.append(
      el('span', 'folder-icon', icon),
      el('span', 'folder-title', title),
      el('span', 'folder-count', count ? String(count) : 'скоро'),
    );
    return a;
  };
  folders.append(mkFolder('#/', '🎮', 'Все игры', games.length, '#5B8DEF', subjectId === null));
  subjects.forEach((s) => {
    const n = games.filter((g) => g.subject === s.id).length;
    folders.append(mkFolder(`#/s/${s.id}`, s.icon, s.title, n, s.color, subjectId === s.id));
  });

  const current = subjectId ? subjectById(subjectId) : null;
  const list = subjectId ? games.filter((g) => g.subject === subjectId) : games;
  const heading = el('h2', 'heading', current ? `${current.icon} ${current.title}` : '🎮 Все игры');

  const grid = el('main', 'grid');
  if (list.length === 0) {
    grid.append(el('div', 'soon', 'Игры в этой папке скоро появятся 🚧'));
  }
  list.forEach((g) => grid.append(card(g)));

  page.append(top, folders, heading, grid);
  app.replaceChildren(page);
  window.scrollTo(0, 0);
}

function card(g: Game) {
  const subj = subjectById(g.subject)!;
  const a = el('a', 'card');
  a.href = `#/g/${g.id}`;
  a.style.setProperty('--c', g.color ?? subj.color);
  a.append(
    el('span', 'card-stars', stars(getStars(g.id))),
    el('span', 'card-icon', g.icon),
    el('span', 'card-title', g.title),
    el('span', 'card-tag', `${subj.title} · ${g.grades}`),
  );
  return a;
}

// ---------- Экран игры ----------

let gameToken = 0;

async function renderGame(id: string) {
  const g = gameById(id);
  if (!g) return renderHome(null);
  const token = ++gameToken;
  document.title = `${g.title} — Игротека`;
  const subj = subjectById(g.subject)!;

  const screen = el('div', 'game-screen');
  screen.style.setProperty('--c', g.color ?? subj.color);

  const bar = el('header', 'game-bar');
  const home = el('a', 'home-btn', '🏠 Домой');
  home.href = '#/';
  const title = el('div', 'game-title', `${g.icon} ${g.title}`);
  const mute = el('button', 'mute-btn', isMuted() ? '🔇' : '🔊');
  mute.setAttribute('aria-label', 'Звук');
  mute.onclick = () => {
    setMuted(!isMuted());
    mute.textContent = isMuted() ? '🔇' : '🔊';
  };
  bar.append(home, title, mute);

  const play = el('div', 'play');
  screen.append(bar, play);
  app.replaceChildren(screen);
  window.scrollTo(0, 0);

  const launch = async () => {
    play.replaceChildren(el('div', 'loading', '⏳'));
    const mod = await g.load();
    if (token !== gameToken) return; // успели уйти в другое место
    play.replaceChildren();
    mod.default({
      root: play,
      sound,
      speak,
      finish: (n) => showReward(play, g, n, launch),
    });
  };
  void launch();
}

function showReward(play: HTMLElement, g: Game, n: number, again: () => void) {
  saveStars(g.id, n);
  sound.win();
  const box = el('div', 'reward');
  box.append(
    el('div', 'reward-title', ['Хорошая попытка!', 'Хорошо!', 'Отлично!', 'Супер!'][n]),
    el('div', 'reward-stars', stars(n)),
  );
  const row = el('div', 'reward-actions');
  const more = el('button', 'btn primary', '🔁 Ещё раз');
  more.onclick = () => again();
  const menu = el('a', 'btn', '🏠 В меню');
  menu.href = `#/s/${g.subject}`;
  row.append(more, menu);
  box.append(row);

  const colors = ['#FF5E7E', '#FFC93C', '#4F8DF7', '#2FB67C', '#8B6CF0', '#F5894A'];
  for (let i = 0; i < 40; i++) {
    const c = el('i', 'confetti');
    c.style.left = Math.random() * 100 + '%';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = Math.random() * 0.8 + 's';
    c.style.animationDuration = 2 + Math.random() * 1.5 + 's';
    box.append(c);
  }
  play.replaceChildren(box);
}

// ---------- Роутер (hash — работает на любом статическом хостинге) ----------

function route() {
  speechSynthesis?.cancel();
  const [, kind, arg] = location.hash.split('/');
  if (kind === 'g' && arg) void renderGame(arg);
  else if (kind === 's' && arg) renderHome(arg);
  else renderHome(null);
}

window.addEventListener('hashchange', route);
route();
