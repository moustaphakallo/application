const crypto = require('crypto');

function generateReference(date = new Date()) {
  const datePart = [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0')
  ].join('');
  const randomPart = crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 6);
  return `PS-${datePart}-${randomPart}`;
}

module.exports = generateReference;
