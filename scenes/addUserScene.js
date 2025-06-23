const { Scenes, Markup } = require('telegraf');
const db = require('../db/users');
const startHandler = require('../handlers/start');
const { safeEdit } = require('../core/utils');

const addUserScene = new Scenes.WizardScene(
  'addUser',
  // Step 0: Prompt for user ID
  async (ctx) => {
    await ctx.reply(ctx.i18n.t('add_user_prompt_message'), Markup.inlineKeyboard([
      Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_users_menu')
    ]));
    return ctx.wizard.next();
  },
  // Step 1: Process user ID
  async (ctx) => {
    if (ctx.callbackQuery && ctx.callbackQuery.data === 'back_to_users_menu') {
      await ctx.answerCbQuery();
      await ctx.deleteMessage().catch(e => console.warn("Could not delete message:", e)); // Удаляем сообщение сцены
      // Возвращаемся в usersHandler для отображения списка пользователей
      // Так как usersHandler - это не сцена, нам нужно вызвать его вручную и затем покинуть текущую сцену.
      await require('../handlers/users')(ctx); // Вызываем usersHandler
      return ctx.scene.leave();
    }

    const userId = parseInt(ctx.message.text, 10);

    if (isNaN(userId)) {
      await ctx.reply(ctx.i18n.t('add_user_invalid_id'));
      return ctx.wizard.currentStep; // Stay on this step
    }

    try {
      await db.addUser({ id: userId, username: '', is_admin: false });
      await ctx.reply(ctx.i18n.t('user_added'));
    } catch (error) {
      console.error("Error adding user:", error);
      await ctx.reply("Произошла ошибка при добавлении пользователя."); // Fallback message
    }

    await startHandler(ctx); // Возвращаемся в главное меню
    return ctx.scene.leave();
  }
);

module.exports = addUserScene; 