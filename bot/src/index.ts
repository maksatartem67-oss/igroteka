import { Bot, InlineKeyboard, type Context } from "grammy";
import { mockProvider } from "./providers/mock.js";
import { smartnationProvider } from "./providers/smartnation.js";
import { subjectDetail, summary } from "./format.js";
import { newGrades } from "./diff.js";
import { loadState, saveState } from "./state.js";
import type { GradeProvider } from "./types.js";

const token = process.env.BOT_TOKEN;
if (!token) throw new Error("Задайте BOT_TOKEN в файле .env (см. .env.example)");

const useReal = process.env.PROVIDER === "smartnation";
const provider: GradeProvider = useReal ? smartnationProvider : mockProvider;
const creds = { login: process.env.SMARTNATION_LOGIN ?? "", password: process.env.SMARTNATION_PASSWORD ?? "" };
if (useReal && (!creds.login || !creds.password)) throw new Error("Задайте SMARTNATION_LOGIN и SMARTNATION_PASSWORD в .env");
const syncEveryMs = Math.max(5, Number(process.env.SYNC_MINUTES ?? 30)) * 60_000;

const state = loadState();
if (process.env.OWNER_ID) state.ownerId = Number(process.env.OWNER_ID);
const bot = new Bot(token);

// Доступ только владельцу. Если владелец не задан — им становится первый, кто напишет /start.
bot.use(async (ctx, next) => {
  const id = ctx.from?.id;
  if (!id) return;
  if (state.ownerId === undefined && ctx.message?.text?.startsWith("/start")) { state.ownerId = id; saveState(state); }
  if (id !== state.ownerId) return void (await ctx.reply?.("🔒 Это личный бот."));
  await next();
});

const fmtTime = (iso?: string) => iso ? new Date(iso).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "ещё не было";

let syncing = false;
/** Забирает оценки, сохраняет снимок. Возвращает список новых оценок (при первом запуске — пустой). */
async function sync(): Promise<{ ok: boolean; fresh: ReturnType<typeof newGrades>; error?: string }> {
  if (syncing) return { ok: true, fresh: [] };
  syncing = true;
  try {
    const next = await provider.fetchAll(creds);
    const first = !state.syncedAt;
    const fresh = first ? [] : newGrades(state.snapshot, next);
    state.snapshot = next; state.syncedAt = new Date().toISOString(); saveState(state);
    return { ok: true, fresh };
  } catch (e) {
    return { ok: false, fresh: [], error: e instanceof Error ? e.message : String(e) };
  } finally { syncing = false; }
}

async function notifyFresh(fresh: Awaited<ReturnType<typeof sync>>["fresh"]) {
  if (!fresh.length || state.ownerId === undefined) return;
  const lines = fresh.map(g => `• <b>${g.subject}</b>: <b>${g.value}</b> (${g.date.slice(8)}.${g.date.slice(5, 7)})${g.kind ? " — " + g.kind : ""}`);
  await bot.api.sendMessage(state.ownerId, `🆕 <b>Новые оценки</b>\n\n${lines.join("\n")}`, { parse_mode: "HTML" });
}

async function showAll(ctx: Context) {
  if (!state.syncedAt) { const r = await sync(); if (!r.ok) return void (await ctx.reply(`⚠️ Не удалось получить оценки: ${r.error}`)); }
  const all = state.snapshot;
  const kb = new InlineKeyboard();
  all.forEach((s, i) => { kb.text(s.subject, `s:${i}`); if (i % 2) kb.row(); });
  kb.row().text("🔄 Обновить", "sync");
  await ctx.reply(`${summary(all)}\n\n🕒 Обновлено: ${fmtTime(state.syncedAt)}`, { parse_mode: "HTML", reply_markup: kb });
}

bot.command("start", ctx => ctx.reply(
  `Привет! Я показываю твои оценки из Smartnation и пишу, когда появляются новые.\n\n/grades — все предметы\n/sync — обновить сейчас\n\nТвой Telegram id: ${ctx.from?.id}`,
  { reply_markup: new InlineKeyboard().text("📚 Мои оценки", "all") }));
bot.command(["grades", "avg"], showAll);
bot.callbackQuery("all", async ctx => { await ctx.answerCallbackQuery(); await showAll(ctx); });

async function manualSync(ctx: Context) {
  const r = await sync();
  if (!r.ok) return void (await ctx.reply(`⚠️ Не удалось обновить: ${r.error}`));
  await notifyFresh(r.fresh);
  if (!r.fresh.length) await ctx.reply("✅ Всё актуально, новых оценок нет.");
  await showAll(ctx);
}
bot.command("sync", manualSync);
bot.callbackQuery("sync", async ctx => { await ctx.answerCallbackQuery("Обновляю…"); await manualSync(ctx); });

bot.callbackQuery(/^s:(\d+)$/, async ctx => {
  const s = state.snapshot[Number(ctx.match[1])];
  await ctx.answerCallbackQuery();
  if (s) await ctx.reply(subjectDetail(s), { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("⬅️ Все предметы", "all") });
});

bot.catch(err => console.error("Ошибка бота:", err.error instanceof Error ? err.error.message : err.error));

// Фоновая проверка: пока компьютер включён и бот запущен, оценки подтягиваются сами.
let lastError = "";
async function tick() {
  const r = await sync();
  if (r.ok) { lastError = ""; await notifyFresh(r.fresh).catch(e => console.error(e)); }
  else if (r.error !== lastError) { // про одну и ту же ошибку пишем один раз
    lastError = r.error ?? "";
    console.error("Синхронизация:", r.error);
    if (state.ownerId !== undefined) await bot.api.sendMessage(state.ownerId, `⚠️ Не получилось обновить оценки: ${r.error}`).catch(() => {});
  }
}
setInterval(() => void tick(), syncEveryMs);
// Компьютер «проснулся» после сна — таймер мог пропустить срок, проверяем сразу.
let lastBeat = Date.now();
setInterval(() => { const now = Date.now(); if (now - lastBeat > 120_000) void tick(); lastBeat = now; }, 30_000);

bot.start({ onStart: me => { console.log(`Бот @${me.username} запущен, источник: ${useReal ? "smartnation" : "mock"}, проверка каждые ${syncEveryMs / 60_000} мин`); void tick(); } });
