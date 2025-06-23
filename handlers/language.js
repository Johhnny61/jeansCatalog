const db = require('../db/users');
const languages = require('../config/languages');
const { Markup } = require('telegraf');
const { safeEdit, escapeMarkdownV2 } = require('../core/utils');
const startHandler = require('./start');

module.exports = async (ctx) => {
  // Если это callback с выбором языка
  if (ctx.callbackQuery && ctx.callbackQuery.data.startsWith('language_')) {
    const lang = ctx.callbackQuery.data.split('_')[1];
    await db.setLanguage(ctx.from.id, lang);
    ctx.state.user.language = lang;

    // Кнопки выбора языка + кнопка "назад"
    const buttons = languages.map(l => [Markup.button.callback(`${l.emoji} ${l.name}`, `language_${l.code}`)]);
    buttons.push([Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_main_menu')]);

    // Редактируем предыдущее сообщение, показывая подтверждение
    await safeEdit(
      ctx,
      ctx.callbackQuery.message.message_id,
      escapeMarkdownV2(ctx.i18n.t('language_set')),
      {
        reply_markup: Markup.inlineKeyboard(buttons).reply_markup,
        parse_mode: 'MarkdownV2'
      }
    );
    return;
  }

  // Иначе — показываем меню выбора языка
  const buttons = languages.map(l => [Markup.button.callback(`${l.emoji} ${l.name}`, `language_${l.code}`)]);
  buttons.push([Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_main_menu')]);

  if (ctx.updateType === 'callback_query' && ctx.callbackQuery.message) {
    // Редактируем предыдущее сообщение
    await safeEdit(
      ctx,
      ctx.callbackQuery.message.message_id,
      escapeMarkdownV2(ctx.i18n.t('choose_language')),
      {
        reply_markup: Markup.inlineKeyboard(buttons).reply_markup,
        parse_mode: 'MarkdownV2'
      }
    );
  } else {
    // Просто отправляем новое сообщение
    await ctx.reply(escapeMarkdownV2(ctx.i18n.t('choose_language')), {
      reply_markup: Markup.inlineKeyboard(buttons),
      parse_mode: 'MarkdownV2'
    });
  }
};