// Test harness: load the real browser source files (which define globals,
// no module system) into a vm sandbox with minimal browser stubs, then expose
// the resulting globals to the node:test suites.
//
// Run with:  node --test   (from repo root)

const fs = require('fs');
const vm = require('vm');
const path = require('path');

// A minimal document.cookie jar that mimics browser set/get/delete semantics:
// assigning `document.cookie = "k=v; ..."` upserts a single cookie; an expiry in
// the past (Thu, 01-Jan-70) removes it. Reading returns "k=v; k2=v2".
function makeCookieDoc() {
	var jar = {};
	return {
		get cookie() {
			return Object.keys(jar).map(function (k) { return k + '=' + jar[k]; }).join('; ');
		},
		set cookie(str) {
			var pair = String(str).split(';')[0];
			var eq = pair.indexOf('=');
			if (eq < 0) return;
			var k = pair.slice(0, eq).trim();
			var v = pair.slice(eq + 1);
			if (/expires=Thu, 01-Jan-70/.test(str)) delete jar[k];
			else jar[k] = v;
		}
	};
}

function loadEnv() {
	var sandbox = {
		document: makeCookieDoc(),
		alert: function () {},
		console: console,
		// escape/unescape are browser globals used by cookies.js
		escape: escape,
		unescape: unescape,
		// globals referenced (but not exercised) by the loaded files
		Avro_BanglaWord: '',
		cookiePFX: 'bnwtest'
	};
	sandbox.window = sandbox;
	sandbox.self = sandbox;
	vm.createContext(sandbox);

	// Load order matches index.html: char maps and helpers before converters.
	var files = ['bn.js', 'en.js', 'chmap.js', 'common.js', 'converter.js', 'rconverter.js', 'cookies.js'];
	files.forEach(function (f) {
		var code = fs.readFileSync(path.join(__dirname, '..', 'code', f), 'utf8');
		vm.runInContext(code, sandbox, { filename: f });
	});

	return sandbox;
}

module.exports = { loadEnv: loadEnv };
