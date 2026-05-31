const { test } = require('node:test');
const assert = require('node:assert');
const { loadEnv } = require('./harness');

const env = loadEnv();

test('IsBanglaDigit', () => {
	assert.ok(env.IsBanglaDigit('০'));
	assert.ok(env.IsBanglaDigit('৯'));
	assert.ok(!env.IsBanglaDigit('5'));
	assert.ok(!env.IsBanglaDigit('ক'));
});

test('IsBanglaPreKar / PostKar / Kar', () => {
	assert.ok(env.IsBanglaPreKar('ি'));
	assert.ok(env.IsBanglaPreKar('ে'));
	assert.ok(!env.IsBanglaPreKar('া')); // aa-kar is a post kar
	assert.ok(env.IsBanglaPostKar('া'));
	assert.ok(env.IsBanglaPostKar('ু'));
	assert.ok(!env.IsBanglaPostKar('ি'));
	// kar is the union of pre and post
	assert.ok(env.IsBanglaKar('ি'));
	assert.ok(env.IsBanglaKar('া'));
	assert.ok(!env.IsBanglaKar('ক'));
});

test('IsBanglaBanjonborno / Soroborno', () => {
	assert.ok(env.IsBanglaBanjonborno('ক'));
	assert.ok(env.IsBanglaBanjonborno('হ'));
	assert.ok(!env.IsBanglaBanjonborno('আ'));
	assert.ok(env.IsBanglaSoroborno('অ'));
	assert.ok(env.IsBanglaSoroborno('ঔ'));
	assert.ok(!env.IsBanglaSoroborno('ক'));
});

test('IsBanglaFola / Halant', () => {
	assert.ok(env.IsBanglaFola('্য')); // ja-fola
	assert.ok(env.IsBanglaFola('্র')); // ra-fola
	assert.ok(!env.IsBanglaFola('্'));
	assert.ok(env.IsBanglaHalant('্'));
	assert.ok(!env.IsBanglaHalant('ক'));
});

test('IsBangla aggregates categories', () => {
	assert.ok(env.IsBangla('ক'));
	assert.ok(env.IsBangla('আ'));
	assert.ok(env.IsBangla('০'));
	assert.ok(!env.IsBangla('A'));
	assert.ok(!env.IsBangla('1'));
});

test('IsASCII takes a char code (not a char)', () => {
	assert.ok(env.IsASCII(65));   // 'A'
	assert.ok(env.IsASCII(0));
	assert.ok(env.IsASCII(127));
	assert.ok(!env.IsASCII(128));
	assert.ok(!env.IsASCII('ক'.charCodeAt(0))); // 2453
});

test('IsSpace', () => {
	[' ', '\t', '\n', '\r'].forEach((c) => assert.ok(env.IsSpace(c)));
	assert.ok(!env.IsSpace('x'));
});

test('MapKarToSorborno', () => {
	assert.strictEqual(env.MapKarToSorborno('া'), 'আ');
	assert.strictEqual(env.MapKarToSorborno('ি'), 'ই');
	assert.strictEqual(env.MapKarToSorborno('ৌ'), 'ঔ');
	assert.strictEqual(env.MapKarToSorborno('ক'), ''); // unmapped -> empty
});

test('MapSorbornoToKar', () => {
	assert.strictEqual(env.MapSorbornoToKar('আ'), 'া');
	assert.strictEqual(env.MapSorbornoToKar('ই'), 'ি');
	assert.strictEqual(env.MapSorbornoToKar('ঔ'), 'ৌ');
	assert.strictEqual(env.MapSorbornoToKar('ক'), ''); // unmapped -> empty
});

test('Kar<->Sorborno round-trips for the simple vowels', () => {
	['আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ও', 'ঔ'].forEach((s) => {
		assert.strictEqual(env.MapKarToSorborno(env.MapSorbornoToKar(s)), s);
	});
});

// Regression: Insert() fallback branch (no selection API) appended an undefined
// `value` instead of the `text` argument. Drive a field with no selection support.
test('Insert fallback branch appends the text argument (regression)', () => {
	const field = { value: 'abc', scrollTop: 0, focus() {} };
	env.Avro_BanglaWord = '';
	env.Insert(field, 'X');
	assert.strictEqual(field.value, 'abcX');
});
