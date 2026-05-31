const { test } = require('node:test');
const assert = require('node:assert');
const { loadEnv } = require('./harness');

test('bnwSetCookie / bnwGetCookie round-trip', () => {
	const env = loadEnv();
	env.bnwSetCookie('foo', 'bar', 30, '/', '');
	assert.strictEqual(env.bnwGetCookie('foo'), 'bar');
});

test('bnwGetCookie returns null for a missing cookie', () => {
	const env = loadEnv();
	assert.strictEqual(env.bnwGetCookie('nope'), null);
});

test('bnwSetCookie escapes/unescapes values transparently', () => {
	const env = loadEnv();
	env.bnwSetCookie('k', 'a b;c', 1);
	assert.strictEqual(env.bnwGetCookie('k'), 'a b;c');
});

// Regression: bnwDeleteCookie called an undefined getCookie() (should be
// bnwGetCookie), which threw a ReferenceError so deletion never worked.
test('bnwDeleteCookie removes an existing cookie (regression)', () => {
	const env = loadEnv();
	env.bnwSetCookie('temp', 'x', 1);
	assert.strictEqual(env.bnwGetCookie('temp'), 'x');
	env.bnwDeleteCookie('temp');
	assert.strictEqual(env.bnwGetCookie('temp'), null);
});
