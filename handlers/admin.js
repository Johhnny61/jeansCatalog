const db = require('../db/users');
const { safeEdit } = require('../core/utils');

module.exports = async (ctx) => {
  if (!ctx.state.user || !ctx.state.user.is_admin) {
    if (ctx.updateType === 'callback_query' && ctx.callbackQuery.message) {
      await safeEdit(ctx, ctx.callbackQuery.message.message_id, ctx.i18n.t('not_allowed'));
    } else {
      await ctx.reply(ctx.i18n.t('not_allowed'));
    }
    return;
  }
  if (ctx.updateType === 'callback_query' && ctx.callbackQuery.message) {
    await safeEdit(ctx, ctx.callbackQuery.message.message_id, ctx.i18n.t('admin_panel'));
  } else {
    await ctx.reply(ctx.i18n.t('admin_panel'));
  }
}; 