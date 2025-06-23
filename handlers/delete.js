const { safeEdit } = require('../core/utils');

module.exports = async (ctx) => {
  if (ctx.updateType === 'callback_query' && ctx.callbackQuery.message) {
    await safeEdit(ctx, ctx.callbackQuery.message.message_id, 'Функция удаления будет реализована позже.');
  } else {
    await ctx.reply('Функция удаления будет реализована позже.');
  }
}; 