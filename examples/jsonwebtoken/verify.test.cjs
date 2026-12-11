const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const test = require('node:test');
const jwt = require('jsonwebtoken');

const key = randomBytes(32);
const token = jwt.sign({ sub: 'pilot-user' }, key, { algorithm: 'HS256' });
const options = { algorithms: ['HS256'] };

test('the installed version matches the registry recommendation', () => {
  assert.equal(require('jsonwebtoken/package.json').version, '9.0.3');
});

test('a correctly signed token verifies with the configured key', () => {
  assert.equal(jwt.verify(token, key, options).sub, 'pilot-user');
});

test('verification fails when the configured key is missing', () => {
  assert.throws(() => jwt.verify(token, undefined, options), {
    name: 'JsonWebTokenError',
    message: 'secret or public key must be provided',
  });
});
