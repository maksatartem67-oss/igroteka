import type { Subject } from './types';

export const subjects: Subject[] = [
  { id: 'math', title: 'Математика', icon: '🔢', color: '#4F8DF7' },
  { id: 'russian', title: 'Русский язык', icon: '📖', color: '#F5894A' },
  { id: 'logic', title: 'Логика', icon: '🧩', color: '#8B6CF0' },
  { id: 'world', title: 'Окружающий мир', icon: '🌳', color: '#2FB67C' },
  { id: 'english', title: 'Английский', icon: '🇬🇧', color: '#EF5E8C' },
];

export const subjectById = (id: string) => subjects.find((s) => s.id === id);
