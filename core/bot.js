const { Telegraf, Scenes, session } = require('telegraf');
const path = require('path');
const I18n = require('i18n');
const { attachUser } = require('./permissions');

I18n.configure({
  locales: ['ru', 'en', 'pk'],
  directory: path.join(__dirname, '../locales'),
  defaultLocale: 'ru',
  objectNotation: true
});

const i18nMiddleware = (ctx, next) => {
  const userLanguage = ctx.state?.user?.language || 'ru';
  I18n.setLocale(userLanguage);
  ctx.i18n = { t: I18n.__.bind(I18n) };
  return next();
};

const bot = new Telegraf(process.env.BOT_TOKEN);
const stage = new Scenes.Stage([]);

bot.use(session());
bot.use(attachUser);
bot.use(i18nMiddleware);
bot.use(stage.middleware());

module.exports = { bot, stage }; 