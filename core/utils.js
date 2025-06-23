async function safeEdit(ctx, messageId, text, extra = {}) {
    try {
      await ctx.telegram.editMessageText(
        ctx.chat.id,
        messageId,
        null,
        text,
        extra
      );
      return true; // Успешно отредактировано
    } catch (error) {
      console.error(`safeEdit failed for messageId ${messageId}:`, error.message, error.code, error.description);
      if (error.code === 400 && error.description && 
          (error.description.includes('message can\'t be edited') || error.description.includes('message is not modified'))) {
        console.warn('Не удалось изменить сообщение: сообщение не может быть отредактировано или не изменено.');
        // Не отправляем новое сообщение, просто сообщаем о неудаче
        return false; // Не удалось отредактировать
      } else {
        throw error; // Перебросить другие ошибки
      }
    }
  }
  
  async function safeEditReplyMarkup(ctx, messageId, replyMarkup) {
    try {
      await ctx.telegram.editMessageReplyMarkup(
        ctx.chat.id,
        messageId,
        null,
        replyMarkup
      );
    } catch (error) {
      console.error(`safeEditReplyMarkup failed for messageId ${messageId}:`, error.message, error.code, error.description);
      // В данном случае, если нельзя удалить кнопки, не будем пересоздавать сообщение
      // так как это может быть нежелательно для пользователя. Просто логируем ошибку.
      console.warn('Не удалось изменить кнопки сообщения:', error.message);
    }
  }
  
  function escapeMarkdownV2(text) {
    // Символы, которые нужно экранировать в MarkdownV2:
    // _, *, [, ], (, ), ~, `, >, #, +, -, =, |, {, }, ., !
    return text.replace(/([_*\[\]()~`>#+\-=|{}.!])/g, '\\$1');
  }
  
  module.exports = { safeEdit, safeEditReplyMarkup, escapeMarkdownV2 };