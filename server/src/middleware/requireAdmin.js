const AppError = require('../utils/AppError');

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Admins only', 403));
  }
  return next();
}

module.exports = requireAdmin;
