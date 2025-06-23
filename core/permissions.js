const db = require('../db/users');

async function attachUser(ctx, next) {
  if (!ctx.from) return next();
  const user = await db.getUser(ctx.from.id);
  ctx.state.user = user;
  return next();
}

function isAdmin(ctx) {
  return ctx.state.user && ctx.state.user.is_admin;
}

function isUser(ctx) {
  return ctx.state.user != null;
}

module.exports = { attachUser, isAdmin, isUser }; 