const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

exports.ADMIN_USERNAME = 'admin@snyk.io';

exports.hashPassword = async function (password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 32, options);
  return `scrypt-v1:${salt.toString('hex')}:${key.toString('hex')}`;
};

exports.verifyPassword = async function (password, storedHash) {
  if (typeof storedHash !== 'string') return false;
  const match = /^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{64})$/.exec(storedHash);
  if (!match) return false;

  const salt = Buffer.from(match[1], 'hex');
  const expected = Buffer.from(match[2], 'hex');
  const actual = await scrypt(password, salt, expected.length, options);
  return crypto.timingSafeEqual(actual, expected);
};
