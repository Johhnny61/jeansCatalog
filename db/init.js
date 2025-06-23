// const pool = require('./index');

// async function initDb() {
//   try {
//     await pool.query(`
//         DROP TABLE IF EXISTS users;
//       CREATE TABLE IF NOT EXISTS users (
//         id BIGINT PRIMARY KEY,
//         username TEXT,
//         language TEXT DEFAULT 'en',
//         is_admin BOOLEAN DEFAULT false
//       );
//     `);
//     console.log('Таблица users успешно создана или уже существует.');
//   } catch (err) {
//     console.error('Ошибка при создании таблицы users:', err);
//   } finally {
//     await pool.end();
//   }
// }

// initDb(); 