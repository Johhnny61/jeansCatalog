require('dotenv').config();
const { bot, stage } = require('./core/bot');

const startHandler = require('./handlers/start');
const adminHandler = require('./handlers/admin');
const languageHandler = require('./handlers/language');
const forwarderHandler = require('./handlers/forwarder');
const addItemScene = require('./scenes/addItemScene');
const usersHandler = require('./handlers/users');
const deleteHandler = require('./handlers/delete');
const addUserScene = require('./scenes/addUserScene');

stage.register(addItemScene);
stage.register(addUserScene);

bot.start(startHandler);
bot.command('admin', adminHandler);
bot.action(/language/, languageHandler);
bot.action(/add_item/, async (ctx) => {
  await ctx.deleteMessage().catch(e => console.warn("Could not delete menu message:", e));
  return ctx.scene.enter('addItem');
});
bot.action('back_to_main_menu', async (ctx) => {
  try {
    await ctx.answerCbQuery(); // убирает "часики" на кнопке
    await startHandler(ctx);
  } catch (error) {
    console.error('Ошибка в back_to_main_menu:', error);
  }
});
// bot.on('callback_query', forwarderHandler); // Закомментировано, так как перехватывает все callback_query
bot.action(/users/, usersHandler);
bot.action(/add_user/, async (ctx) => {
  await ctx.answerCbQuery();
  return ctx.scene.enter('addUser');
});
bot.action(/delete_item/, deleteHandler);


bot.launch();
console.log('Бот запущен');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM')); 