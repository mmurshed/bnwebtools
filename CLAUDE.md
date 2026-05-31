# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Bangla Unicode Web Tools 2 — a client-side, browser-only app for typing Bangla in
Unicode and converting between Unicode and legacy ASCII-based Bangla encodings
(Bijoy, Somewherein, Boishakhi, Bangsee, Bornosoft, phonetic, HTML-safe hex/dec).

There is **no build system, no package manager, no test suite, and no server**. It
is plain HTML + vanilla JavaScript (circa 2007, ES3-era style: `var`, global
functions, `document.all` IE checks). To run it, open `index.html` in a browser.
To "test" a change, exercise it manually in the browser.

Licensed LGPL/GPL (see `gpl-3.0.txt`, `lgpl.txt`). Keep the license header block at
the top of each `code/*.js` file intact when editing.

## Architecture

`index.html` is the whole UI and the glue. It loads the `code/*.js` files **in a
required order** (see the `<SCRIPT SRC=...>` block near the top) and they
communicate through **shared mutable globals** — there are no modules. Order
matters: resource dicts and char maps must load before the code that reads them.

Two independent features share the same helpers:

1. **Live typing** (`layout.js`) — `onkeydown`/`onkeypress` handlers on the `EDT`
   textarea (`KeyBoardDown`/`KeyBoardPress`) route to `ProcessCharacter`, which
   maps the keystroke through the active keyboard layout and applies
   context-sensitive modifier logic (kar reordering, ref, o/ou-kar, fola). Layouts
   are selected by the `KeyBoardLayout` global (constants `BIJOY`, `UNIJOY`,
   `PROBHAT`, `SWIPHONETIC`, `AVROPHONETIC`, `BORNOSOFTACCENT`, `ENGLISH`). Per-layout
   modifier handling lives in dedicated functions (`GetAvroPhonetic...`,
   `GetSomewhereinPhonetic...`, `GetBornosoft...`).

2. **Bulk conversion** — `converter.js` (`ConvertToUnicode(ConvertFrom, line)`) goes
   legacy-ASCII → Unicode; `rconverter.js` (`ConvertToASCII(ConvertTo, line)`) goes
   the reverse. The active encoding is the `ConvertFrom` global. Both run a final
   reordering pass (`ReArrangeUnicodeConvertedText` / `ReArrangeUnicodeText`) that
   fixes Bangla glyph ordering rules (pre-kar placement, ref, conjuncts).

**Unicode is the internal canonical form.** Conversions are always to/from Unicode;
there is no direct legacy-to-legacy path.

### Supporting files

- `common.js` — shared primitives: textarea edit ops (`Insert`, `RemoveNInsert`),
  the `IsBangla*` character-category predicates used everywhere by the layout and
  converter logic, and `MapKarToSorborno` / `MapSorbornoToKar`.
- `chmap.js` — Bangla character arrays (vowels, consonants, kars, etc.).
- `bn.js` / `en.js` — UI string resources as `{elementId: html}` dicts. `index.html`
  applies them via `SetResourceStrings()` against the live `resource` global;
  `ToggleLanguage` swaps `resource` between `bn_resource` and `en_resource`.
- `avrodict.js` — third-party Avro phonetic autocorrect dictionary from OmicronLab.
  **Do not hand-edit** (it says so at the top); it is generated data.
- `cookies.js`, `sizer.js` — third-party helpers. Persist the chosen layout,
  converter, and font size across sessions under cookie prefix `bnw2` (`cookiePFX`).
  `SaveOptions`/`RestoreOptions` in `index.html` read/write these.

## Conventions and gotchas

- Adding a keyboard layout or an encoding touches multiple files in lockstep:
  the conversion table + reordering logic (`converter.js`/`rconverter.js` or
  `layout.js`), the `ConvertFrom`/`KeyBoardLayout` dispatch switches and radio-button
  wiring in `index.html`, and the resource strings in `bn.js`/`en.js`.
- `code/layout.js.new` is a near-duplicate variant of `layout.js` (differs by some
  zero-width-joiner characters and inlined constants). `index.html` loads
  `layout.js`, not the `.new` file. Treat `.new` as a scratch/alternate copy.
- Source files contain literal Bangla Unicode and sometimes invisible characters
  (zero-width joiner U+200C/U+200D) that are semantically significant — be careful
  with edits that might strip or normalize them.
