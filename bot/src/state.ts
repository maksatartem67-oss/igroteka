import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { SubjectGrades } from "./types.js";

export interface State {
  /** Telegram id владельца: только он видит оценки. */
  ownerId?: number;
  snapshot: SubjectGrades[];
  syncedAt?: string;
}

const FILE = process.env.STATE_FILE ?? "data/state.json";

export function loadState(): State {
  if (!existsSync(FILE)) return { snapshot: [] };
  return JSON.parse(readFileSync(FILE, "utf8")) as State;
}

export function saveState(s: State): void {
  mkdirSync(dirname(FILE), { recursive: true });
  const tmp = FILE + ".tmp";
  writeFileSync(tmp, JSON.stringify(s, null, 2));
  renameSync(tmp, FILE); // атомарно: файл не испортится при выключении питания
}
