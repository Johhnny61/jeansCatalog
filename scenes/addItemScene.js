const { Scenes, Markup } = require('telegraf');
const categories = require('../config/categories');
const { safeEditReplyMarkup, safeEdit, escapeMarkdownV2 } = require('../core/utils');
const startHandler = require('../handlers/start');

const addItemScene = new Scenes.WizardScene(
  'addItem',
  // Step 0: Выбор категории
  async (ctx) => {
    ctx.session.item = { photos: [] }; 
    const categoryButtons = Object.keys(categories).map(cat => Markup.button.callback(cat, `select_brand_${cat}`));
    const sentMessage = await ctx.reply(ctx.i18n.t('add_category'), Markup.inlineKeyboard([...categoryButtons, Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_main')], { columns: 2 }));
    ctx.session.mainBotMessageId = sentMessage.message_id; 
    return ctx.wizard.next();
  },
  // Step 1: Обработка выбора категории / Запрос фото
  async (ctx) => {
    if (ctx.callbackQuery && ctx.callbackQuery.data === 'back_to_main') {
      await ctx.answerCbQuery();
      await ctx.deleteMessage(ctx.session.mainBotMessageId).catch(e => console.warn("Could not delete main bot message on back:", e));
      await startHandler(ctx); // Возвращаемся в главное меню
      return ctx.scene.leave();
    }

    if (ctx.callbackQuery && ctx.callbackQuery.data.startsWith('select_brand_')) {
      await ctx.answerCbQuery(); 
      const selectedBrand = ctx.callbackQuery.data.split('_')[2];
      if (!categories[selectedBrand]) {
        await ctx.reply(ctx.i18n.t('add_category')); 
        return;
      }
      ctx.session.item.category = selectedBrand;

      // Редактируем основное сообщение бота: убираем клавиатуру и просим загрузить фото
      await safeEdit(
        ctx,
        ctx.session.mainBotMessageId,
        `${ctx.i18n.t('add_photo_multiple')}`,
        { reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback(ctx.i18n.t('done_uploading_photos'), 'done_photos')],
          [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_brand_selection')] // Кнопка назад
        ]).reply_markup }
      );
      return ctx.wizard.next();
    } else {
      await ctx.reply(ctx.i18n.t('add_category'));
      return;
    }
  },
  // Step 2: Загрузка нескольких фото
  async (ctx) => {
    if (ctx.callbackQuery && ctx.callbackQuery.data === 'back_to_brand_selection') {
      await ctx.answerCbQuery();
      ctx.session.item.photos = []; // Очищаем загруженные фото при возврате
      const categoryButtons = Object.keys(categories).map(cat => Markup.button.callback(cat, `select_brand_${cat}`));
      await safeEdit(
        ctx,
        ctx.session.mainBotMessageId,
        ctx.i18n.t('add_category'),
        { reply_markup: Markup.inlineKeyboard([...categoryButtons, Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_main')], { columns: 2 }).reply_markup }
      );
      return ctx.wizard.back(); // Возвращаемся на шаг 0
    }

    if (ctx.message && ctx.message.photo) {
      if (ctx.session.item.photos.length < 10) {
        ctx.session.item.photos.push(ctx.message.photo[ctx.message.photo.length - 1].file_id);
        const photoCount = ctx.session.item.photos.length;
        
        await ctx.deleteMessage(ctx.message.message_id).catch(e => console.warn("Could not delete user's photo message:", e)); 

        await safeEdit(
          ctx,
          ctx.session.mainBotMessageId,
          `${ctx.i18n.t('photo_received_continue', { count: photoCount })}`,
          { reply_markup: Markup.inlineKeyboard([
            [Markup.button.callback(ctx.i18n.t('done_uploading_photos'), 'done_photos')],
            [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_brand_selection')] // Кнопка назад
          ]).reply_markup }
        );
        return ctx.wizard.currentStep;
      } else {
        await ctx.deleteMessage(ctx.message.message_id).catch(e => console.warn("Could not delete user's photo message:", e)); 
        await safeEdit(
          ctx,
          ctx.session.mainBotMessageId,
          `${ctx.i18n.t('max_photos_reached')}`,
          { reply_markup: Markup.inlineKeyboard([
            [Markup.button.callback(ctx.i18n.t('done_uploading_photos'), 'done_photos')],
            [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_brand_selection')] // Кнопка назад
          ]).reply_markup }
        );
        return ctx.wizard.currentStep;
      }
    } else if (ctx.callbackQuery && ctx.callbackQuery.data === 'done_photos') {
      await ctx.answerCbQuery(); 
      if (ctx.session.item.photos.length === 0) {
        await ctx.reply(ctx.i18n.t('please_upload_at_least_one_photo'));
        return ctx.wizard.currentStep;
      }
      // После завершения загрузки фото, редактируем сообщение и переходим к следующему шагу
      await safeEdit(
        ctx,
        ctx.session.mainBotMessageId,
        `${ctx.i18n.t('add_name')}`,
        { reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_photos')] // Кнопка назад
        ]).reply_markup }
      );
      return ctx.wizard.next();
    } else if (ctx.message) { 
      await ctx.deleteMessage(ctx.message.message_id).catch(e => console.warn("Could not delete user's text message:", e)); 
      await ctx.reply(ctx.i18n.t('add_photo_multiple_error'), { reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback(ctx.i18n.t('done_uploading_photos'), 'done_photos')],
        [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_brand_selection')] // Кнопка назад
      ]).reply_markup });
      return ctx.wizard.currentStep;
    }
  },
  // Step 3: Ввод названия модели
  async (ctx) => {
    if (ctx.callbackQuery && ctx.callbackQuery.data === 'back_to_photos') {
      await ctx.answerCbQuery();
      await safeEdit(
        ctx,
        ctx.session.mainBotMessageId,
        `${ctx.i18n.t('add_photo_multiple')} (${ctx.session.item.photos.length} фото загружено)`,
        { reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback(ctx.i18n.t('done_uploading_photos'), 'done_photos')],
          [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_brand_selection')] // Кнопка назад
        ]).reply_markup }
      );
      return ctx.wizard.back(); // Возвращаемся на шаг 2 (загрузка фото)
    }

    await ctx.deleteMessage(ctx.message.message_id).catch(e => console.warn("Could not delete user's message:", e));
    ctx.session.item.name = ctx.message.text;
    await safeEdit(
      ctx,
      ctx.session.mainBotMessageId,
      `${ctx.i18n.t('add_price')}`,
      { reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_name')] // Кнопка назад
      ]).reply_markup }
    );
    return ctx.wizard.next();
  },
  // Step 4: Ввод цены
  async (ctx) => {
    if (ctx.callbackQuery && ctx.callbackQuery.data === 'back_to_name') {
      await ctx.answerCbQuery();
      await safeEdit(
        ctx,
        ctx.session.mainBotMessageId,
        `${ctx.i18n.t('add_name')} ${ctx.session.item.name}`,
        { reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_photos')] // Кнопка назад
        ]).reply_markup }
      );
      return ctx.wizard.back(); // Возвращаемся на шаг 3 (название)
    }

    await ctx.deleteMessage(ctx.message.message_id).catch(e => console.warn("Could not delete user's message:", e));
    ctx.session.item.price = ctx.message.text;
    await safeEdit(
      ctx,
      ctx.session.mainBotMessageId,
      `${ctx.i18n.t('add_link')}`,
      { reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_price')] // Кнопка назад
      ]).reply_markup }
    );
    return ctx.wizard.next();
  },
  // Step 5: Ввод ссылки
  async (ctx) => {
    if (ctx.callbackQuery && ctx.callbackQuery.data === 'back_to_price') {
      await ctx.answerCbQuery();
      await safeEdit(
        ctx,
        ctx.session.mainBotMessageId,
        `${ctx.i18n.t('add_price')} ${ctx.session.item.price}`,
        { reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_name')] // Кнопка назад
        ]).reply_markup }
      );
      return ctx.wizard.back(); // Возвращаемся на шаг 4 (цена)
    }

    await ctx.deleteMessage(ctx.message.message_id).catch(e => console.warn("Could not delete user's message:", e));
    ctx.session.item.link = ctx.message.text;
    await safeEdit(
      ctx,
      ctx.session.mainBotMessageId,
      `${ctx.i18n.t('add_min_order')}`,
      { reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_link')] // Кнопка назад
      ]).reply_markup }
    );
    return ctx.wizard.next();
  },
  // Step 6: Ввод мин. количества заказа
  async (ctx) => {
    if (ctx.callbackQuery && ctx.callbackQuery.data === 'back_to_link') {
      await ctx.answerCbQuery();
      await safeEdit(
        ctx,
        ctx.session.mainBotMessageId,
        `${ctx.i18n.t('add_link')} ${ctx.session.item.link}`,
        { reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_price')] // Кнопка назад
        ]).reply_markup }
      );
      return ctx.wizard.back(); // Возвращаемся на шаг 5 (ссылка)
    }

    await ctx.deleteMessage(ctx.message.message_id).catch(e => console.warn("Could not delete user's message:", e));
    ctx.session.item.min_order = ctx.message.text;
    await ctx.deleteMessage(ctx.session.mainBotMessageId).catch(e => {});
    const item = ctx.session.item;

    console.log("Текущий язык пользователя:", ctx.state.user.language);
    console.log("Текст add_confirm для текущего языка:", ctx.i18n.t('add_confirm'));

    // Отправляем медиа-группу в целевую супергруппу (здесь подпись нужна и экранирована)
    const mediaGroup = item.photos.map((fileId, index) => ({
      type: 'photo',
      media: fileId,
      caption: index === 0
        ? `Brand: ${item.category}\nModel: ${item.name}\nPrice: ${item.price}\nLink: ${item.link}\nMin. order: ${item.min_order}`
        : undefined
    }));
    await ctx.telegram.sendMediaGroup(ctx.chat.id, mediaGroup);

    const confirmMessage = await ctx.reply(
      `${ctx.i18n.t('confirmation')}`,
      { reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback(ctx.i18n.t('add_confirm'), 'confirm_add')],
        [Markup.button.callback(ctx.i18n.t('button_back'), 'back_to_final_confirm')] // Кнопка назад
      ]).reply_markup }
    );
    ctx.session.confirmationMessageId = confirmMessage.message_id;
    return ctx.wizard.next();
  },

  // Шаг 7 — подтверждение
  async (ctx) => {
    if (ctx.callbackQuery?.data === 'back_to_final_confirm') {
      await ctx.answerCbQuery();
      const msg = await safeEdit(ctx, ctx.session.confirmationMessageId, 'Enter minimum order again:', {
        reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback('⬅️ Back', 'back_to_link')]
        ])
      });
      ctx.session.mainBotMessageId = msg.message_id;
      return ctx.wizard.back();
    }

    if (ctx.callbackQuery?.data === 'confirm_add') {
      await ctx.answerCbQuery();
      const item = ctx.session.item;

      const mediaGroup = item.photos.map((fileId, index) => ({
        type: 'photo',
        media: fileId,
        caption: index === 0
          ? `Brand: ${item.category}\nModel: ${item.name}\nPrice: ${item.price}\nLink: ${item.link}\nMin. order: ${item.min_order}`
          : undefined
      }));

      await ctx.telegram.sendMediaGroup(
        process.env.GROUP_ID,
        mediaGroup,
        { message_thread_id: categories[item.category] }
      );

      await safeEdit(ctx, ctx.session.confirmationMessageId,
        `✅ Added:\nBrand: ${item.category}\nModel: ${item.name}\nPrice: ${item.price}\nLink: ${item.link}\nMin. order: ${item.min_order}`,
        { reply_markup: Markup.inlineKeyboard([]) }
      );

      await startHandler(ctx);
      return ctx.scene.leave();
    }
  }
);

module.exports = addItemScene;