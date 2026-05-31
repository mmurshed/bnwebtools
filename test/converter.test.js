const { test } = require('node:test');
const assert = require('node:assert');
const { loadEnv } = require('./harness');

const env = loadEnv();

test('h2d parses hex', () => {
	assert.strictEqual(env.h2d('09B0'), 0x09B0);
	assert.strictEqual(env.h2d('ff'), 255);
});

test('HTMLSafeToUnicode decimal entities', () => {
	// &#2453; -> U+0995 'ক'
	assert.strictEqual(env.HTMLSafeToUnicode('&#2453;', false), 'ক');
	assert.strictEqual(env.HTMLSafeToUnicode('A&#2453;B', false), 'AকB');
});

test('HTMLSafeToUnicode hex entities', () => {
	// &#0995; (hex) -> U+0995 'ক'
	assert.strictEqual(env.HTMLSafeToUnicode('&#0995;', true), 'ক');
});

test('ReArrangeUnicodeConvertedText moves pre-kar after the consonant', () => {
	// pre-kar 'ি' before 'ক' should render as 'কি'
	assert.strictEqual(env.ReArrangeUnicodeConvertedText('িক', false), 'কি');
});

test('ReArrangeUnicodeConvertedText composes e-kar + aa-kar into o-kar', () => {
	// 'ে' + 'ক' + 'া'  ->  'ক' + 'ো'
	assert.strictEqual(env.ReArrangeUnicodeConvertedText('েকা', false), 'কো');
});

test('ConvertToUnicode phonetic is a passthrough', () => {
	assert.strictEqual(env.ConvertToUnicode('phonetic', 'hello'), 'hello');
});

test('ConvertToUnicode delegates to HTMLSafe decoders', () => {
	assert.strictEqual(env.ConvertToUnicode('htmlsafedec', '&#2453;'), 'ক');
	assert.strictEqual(env.ConvertToUnicode('htmlsafehex', '&#0995;'), 'ক');
});

test('ConvertToUnicode applies the bijoy map (juktakkhor entry)', () => {
	// First entry of the bijoy map: "i¨" -> র + ZWNJ + halant + য
	assert.strictEqual(env.ConvertToUnicode('bijoy', 'i¨'), 'র‌্য');
});
