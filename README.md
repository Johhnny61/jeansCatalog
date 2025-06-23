# Telegram Catalog Bot

## Описание
Бот для каталогизации одежды по брендам с поддержкой ролей, локализацией и отправкой в супергруппу по темам.

## Запуск
1. Установите зависимости:
   ```
   npm install
   ```
2. Заполните файл `.env`:
   ```
   BOT_TOKEN=xxx
   ADMIN_IDS=123456789,987654321
   GROUP_ID=-100xxxxxxxxx
   ```
3. Создайте таблицу пользователей в PostgreSQL:
   ```sql
   CREATE TABLE users (
     id BIGINT PRIMARY KEY,
     username TEXT,
     language TEXT DEFAULT 'ru',
     is_admin BOOLEAN DEFAULT false
   );
   ```
4. Запустите бота:
   ```
   node index.js
   ```

## Структура
- `core/` — ядро бота
- `config/` — категории, языки
- `db/` — работа с БД
- `handlers/` — обработчики команд
- `scenes/` — FSM-сцены
- `locales/` — переводы

## Зависимости
- telegraf
- dotenv
- pg
- i18n 