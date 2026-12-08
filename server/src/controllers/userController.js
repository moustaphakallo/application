const User = require('../models/User');
const AppError = require('../utils/AppError');
const parseIdentifier = require('../utils/parseIdentifier');

async function lookup(req, res) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!query) {
    throw new AppError('Enter a phone number or username', 400);
  }
  const user = await User.findOne(parseIdentifier(query)).select('username fullName');
  if (!user) {
    throw new AppError('No user found', 404);
  }
  if (user._id.equals(req.user._id)) {
    throw new AppError('You cannot send money to yourself', 400);
  }
  return res.json({ user: { username: user.username, fullName: user.fullName } });
}

module.exports = { lookup };
