const pool = require('./index');

async function getUser(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] || null;
}

async function addUser({ id, username, language = 'ru', is_admin = false }) {
  await pool.query(
    'INSERT INTO users (id, username, language, is_admin) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING',
    [id, username, language, is_admin]
  );
}

async function setLanguage(id, language) {
  await pool.query('UPDATE users SET language = $1 WHERE id = $2', [language, id]);
}

async function isAdmin(id) {
  const { rows } = await pool.query('SELECT is_admin FROM users WHERE id = $1', [id]);
  return rows[0]?.is_admin || false;
}

async function getAllUsers() {
  const { rows } = await pool.query('SELECT * FROM users');
  return rows;
}

async function removeUser(id) {
  await pool.query('DELETE FROM users WHERE id = $1', [id]);
}

module.exports = { getUser, addUser, setLanguage, isAdmin, getAllUsers, removeUser }; 