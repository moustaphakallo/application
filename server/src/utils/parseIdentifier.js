function parseIdentifier(value) {
  const identifier = String(value || '').trim();
  return /^[0-9]+$/.test(identifier)
    ? { phone: identifier }
    : { username: identifier.toLowerCase() };
}

module.exports = parseIdentifier;
