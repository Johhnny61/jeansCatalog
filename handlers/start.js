const { Markup } = require('telegraf');
const db = require('../db/users');
const { safeEdit, escapeMarkdownV2 } = require('../core/utils');

module.exports = async (ctx) => {
  const user = await db.getUser(ctx.from.id);
  if (!user) {
    await ctx.reply(ctx.i18n.t('not_allowed'));
    return;
  }
  const isAdmin = user.is_admin;
  const buttons = [
    [Markup.button.callback(ctx.i18n.t('menu_add'), 'add_item')],
    [Markup.button.callback(ctx.i18n.t('menu_language'), 'language')]
  ];
  if (isAdmin) {
    buttons.push([
      // Markup.button.callback(ctx.i18n.t('menu_delete'), 'delete_item'),
      Markup.button.callback(ctx.i18n.t('menu_users'), 'users')
    ]);
  }
  // Если это callback, удаляем предыдущее сообщение и отправляем новое, иначе просто отправляем новое
  if (ctx.updateType === 'callback_query' && ctx.callbackQuery.message) {
    await ctx.deleteMessage(ctx.callbackQuery.message.message_id).catch(e => console.warn("Could not delete previous menu message:", e));
  }
  await ctx.reply(ctx.i18n.t('start_welcome'),
    { reply_markup: Markup.inlineKeyboard(buttons).reply_markup }
  );
}; 