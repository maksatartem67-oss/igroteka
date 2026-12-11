import { Bot, InlineKeyboard } from "grammy";
import { mockProvider } from "./providers/mock.js";
import { smartnationProvider } from "./providers/smartnation.js";
import { subjectDetail, summary } from "./format.js";
import type { Credentials, GradeProvider } from "./types.js";

const token = process.env.BOT_TOKEN;
if (!token) throw new Error("Задайте BOT_TOKEN (см. .env.example)");

const provider: GradeProvider = process.env.PROVIDER === "smartnation" ? smartnationProvider : mockProvider;

// TODO: заменить на зашифрованное хранилище (Turso). Сейчас — только память процесса.
const sessions = new Map<number, Credentials>();
const creds = (id: number): Credentials => sessions.get(id) ?? { login: "demo", password: "" };

const bot = new Bot(token);

bot.command("start", ctx =>
  ctx.reply("Привет! Я показываю твои оценки из Smartnation.\n\n/grades — все предметы\n/avg — средний балл", {
    reply_markup: new InlineKeyboard().text("📚 Мои оценки", "all"),
  }));

async function showAll(ctx: any) {
  const all = await provider.fetchAll(creds(ctx.from.id));
  const kb = new InlineKeyboard();
  all.forEach((s, i) => { kb.text(s.subject, `s:${i}`); if (i % 2) kb.row(); });
  await ctx.reply(summary(all), { parse_mode: "HTML", reply_markup: kb });
}

bot.command(["grades", "avg"], showAll);
bot.callbackQuery("all", async ctx => { await ctx.answerCallbackQuery(); await showAll(ctx); });

bot.callbackQuery(/^s:(\d+)$/, async ctx => {
  const all = await provider.fetchAll(creds(ctx.from.id));
  const s = all[Number(ctx.match[1])];
  await ctx.answerCallbackQuery();
  if (s) await ctx.reply(subjectDetail(s), { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("⬅️ Все предметы", "all") });
});

bot.catch(err => console.error("Ошибка бота:", err.error instanceof Error ? err.error.message : err.error));
bot.start({ onStart: me => console.log(`Бот @${me.username} запущен, источник: ${process.env.PROVIDER ?? "mock"}`) });
