const test = require('node:test');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const crypto = require('crypto-browserify');
const fromCrypto = createRequire(require.resolve('crypto-browserify'));
const browserECDH = fromCrypto('create-ecdh/browser');

test('hashes abc using SHA-256', () => {
  assert.equal(crypto.createHash('sha256').update('abc').digest('hex'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('browser ECDH using the shim agrees with native ECDH', () => {
  const browser = browserECDH('secp256k1');
  const native = require('node:crypto').createECDH('secp256k1');
  browser.generateKeys();
  native.generateKeys();
  assert.deepEqual(browser.computeSecret(native.getPublicKey()), native.computeSecret(browser.getPublicKey()));
});
