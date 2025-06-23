const db = require('../db/users');
const { Markup } = require('telegraf');
const { safeEdit } = require('../core/utils');

module.exports = async (ctx) => {
  // console.log('User state in usersHandler:', ctx.state.user);
  // console.log('Is admin in usersHandler:', ctx.state.user?.is_admin);
  if (!ctx.state.user || !ctx.state.user.is_admin) {
    if (ctx.updateType === 'callback_query' && ctx.callbackQuery.message) {
      await safeEdit(ctx, ctx.callbackQuery.message.message_id, ctx.i18n.t('not_allowed'));
    } else {
      await ctx.reply(ctx.i18n.t('not_allowed'));
    }
    return;
  }
  if (ctx.callbackQuery && ctx.callbackQuery.data.startsWith('add_user_')) {
    const id = ctx.callbackQuery.data.split('_')[2];
    await db.addUser({ id, username: '', is_admin: false });
    await safeEdit(ctx, ctx.callbackQuery.message.message_id, ctx.i18n.t('user_added'));
    return;
  }
  if (ctx.callbackQuery && ctx.callbackQuery.data.startsWith('remove_user_')) {
    const id = ctx.callbackQuery.data.split('_')[2];
    await db.removeUser(id);
    await safeEdit(ctx, ctx.callbackQuery.message.message_id, ctx.i18n.t('user_removed'));
    return;
  }
  const users = await db.getAllUsers();
  const buttons = users.map(u => [
    Markup.button.callback(`${u.username || u.id} (${u.language})`, 'noop'),
    Markup.button.callback('❌', `remove_user_${u.id}`)
  ]);
  buttons.push([
    Markup.button.callback(ctx.i18n.t('add_user_button_text'), 'add_user')
  ]);
  buttons.push([
    Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_main_menu')
  ]);
  if (ctx.updateType === 'callback_query' && ctx.callbackQuery.message) {
    await safeEdit(ctx, ctx.callbackQuery.message.message_id, ctx.i18n.t('user_list'), { reply_markup: Markup.inlineKeyboard(buttons).reply_markup });
  } else {
    await ctx.reply(ctx.i18n.t('user_list'), Markup.inlineKeyboard(buttons));
  }
}; 