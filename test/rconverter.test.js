const { test } = require('node:test');
const assert = require('node:assert');
const { loadEnv } = require('./harness');

const env = loadEnv();

test('d2h converts to 4-digit upper hex', () => {
	assert.strictEqual(env.d2h(0x09B0), '09B0');
	assert.strictEqual(env.d2h(2453), '0995'); // 'ক'
	assert.strictEqual(env.d2h(15), '000F');
});

test('UnicodeToHTMLSafe decimal', () => {
	assert.strictEqual(env.UnicodeToHTMLSafe('ক', false), '&#2453;');
	assert.strictEqual(env.UnicodeToHTMLSafe('Aক', false), 'A&#2453;');
});

test('UnicodeToHTMLSafe hex', () => {
	assert.strictEqual(env.UnicodeToHTMLSafe('ক', true), '&#0995;');
});

test('UnicodeToHTMLSafe leaves ASCII untouched', () => {
	assert.strictEqual(env.UnicodeToHTMLSafe('abc 123', false), 'abc 123');
});

test('ConvertToASCII delegates to HTMLSafe encoders', () => {
	assert.strictEqual(env.ConvertToASCII('htmlsafedec', 'ক'), '&#2453;');
	assert.strictEqual(env.ConvertToASCII('htmlsafehex', 'ক'), '&#0995;');
});

test('ConvertToASCII applies the uni2bijoy map (juktakkhor entry)', () => {
	// uni2bijoy: র + ZWNJ + halant + য  ->  "i¨"
	assert.strictEqual(env.ConvertToASCII('bijoy', 'র‌্য'), 'i¨');
});

test('HTMLSafe round-trips through unicode (hex and dec)', () => {
	const uni = 'ক';
	assert.strictEqual(env.ConvertToUnicode('htmlsafedec', env.ConvertToASCII('htmlsafedec', uni)), uni);
	assert.strictEqual(env.ConvertToUnicode('htmlsafehex', env.ConvertToASCII('htmlsafehex', uni)), uni);
});
