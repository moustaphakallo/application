const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const parseIdentifier = require('../utils/parseIdentifier');

function publicUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    username: user.username,
    phone: user.phone,
    role: user.role,
    balance: user.balance
  };
}

function createToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function register(req, res) {
  const body = req.body || {};
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const pin = typeof body.pin === 'string' ? body.pin.trim() : '';

  if (fullName.length < 2 || fullName.length > 60) {
    throw new AppError('fullName must be between 2 and 60 characters', 400);
  }
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    throw new AppError('username must be 3 to 20 lowercase letters, numbers, or underscores', 400);
  }
  if (!/^[0-9]{8,15}$/.test(phone)) {
    throw new AppError('phone must contain 8 to 15 digits', 400);
  }
  if (password.length < 6) {
    throw new AppError('password must be at least 6 characters', 400);
  }
  if (!/^[0-9]{4}$/.test(pin)) {
    throw new AppError('pin must be exactly 4 digits', 400);
  }

  if (await User.exists({ username })) {
    throw new AppError('Username already taken', 409);
  }
  if (await User.exists({ phone })) {
    throw new AppError('Phone number already registered', 409);
  }

  const [hashedPassword, hashedPin] = await Promise.all([
    bcrypt.hash(password, 10),
    bcrypt.hash(pin, 10)
  ]);
  const user = await User.create({
    fullName,
    username,
    phone,
    password: hashedPassword,
    pin: hashedPin,
    role: 'customer',
    balance: 0
  });

  return res.status(201).json({ token: createToken(user), user: publicUser(user) });
}

async function login(req, res) {
  const identifier = typeof (req.body || {}).identifier === 'string'
    ? req.body.identifier.trim()
    : '';
  const password = typeof (req.body || {}).password === 'string'
    ? req.body.password
    : '';
  if (!identifier || !password) {
    throw new AppError('Enter your phone number or username and password', 400);
  }

  const user = await User.findOne(parseIdentifier(identifier)).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Invalid login details', 400);
  }
  return res.json({ token: createToken(user), user: publicUser(user) });
}

function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, me, publicUser };
