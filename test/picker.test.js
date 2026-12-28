'use strict';
/* Mock-picker tests for folder-picker start directory (startIn).
   Requirement: clicking 连接文件夹 opens the picker AT the imported .md
   file's folder (startIn = .md file handle); pasted text (no file) falls
   back to remembered folder / 'downloads'. */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

let n = 0;
const ok = (c, m) => { assert(c, m); n++; console.log('ok -', m); };

(async () => {
  /* localImages.js is ESM (Vite); load a temp .mjs copy in Node. */
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'localImages.js'), 'utf8');
  const tmp = path.join(os.tmpdir(), 'md2x-localImages-test.mjs');
  fs.writeFileSync(tmp, src);

  const dirHandle = {
    kind: 'directory', name: 'images',
    values: async function* () {},
    queryPermission: async () => 'granted',
  };
  const mdHandle = {
    kind: 'file', name: 'sample.md',
    getFile: async () => ({ name: 'sample.md', type: 'text/markdown', text: async () => '# x' }),
  };

  const dirCalls = [];
  const fileCalls = [];
  globalThis.window = {
    showDirectoryPicker: async (opts) => { dirCalls.push(opts); return dirHandle; },
    showOpenFilePicker: async (opts) => { fileCalls.push(opts); return [mdHandle]; },
  };
  /* No indexedDB in Node: remembered-folder lookups must degrade cleanly. */

  const m = await import('file://' + tmp);

  /* Pure priority: md handle first (opens at .md directory). */
  const same = { name: 'same' }, recent = { name: 'recent' }, def = { name: 'default' };
  ok(m.chooseStartIn({ mdFileHandle: mdHandle, sameDirHandle: same, recentHandle: recent, defaultHandle: def }) === mdHandle,
    'chooseStartIn: md file handle wins');
  ok(m.chooseStartIn({ sameDirHandle: same, recentHandle: recent, defaultHandle: def }) === same,
    'chooseStartIn: same-dir remembered next');
  ok(m.chooseStartIn({ recentHandle: recent, defaultHandle: def }) === recent,
    'chooseStartIn: recent remembered next');
  ok(m.chooseStartIn({ defaultHandle: def }) === def, 'chooseStartIn: default folder next');
  ok(m.chooseStartIn({}) === 'downloads', 'chooseStartIn: downloads fallback');

  /* Pasted text, nothing remembered: picker starts at downloads. */
  let r = await m.pickImageFolder({ dir: 'images' });
  ok(dirCalls[0].startIn === 'downloads' && dirCalls[0].mode === 'read',
    'no md file: showDirectoryPicker startIn=downloads');
  ok(r.folder === 'images', 'picked folder returned');

  /* Import .md via showOpenFilePicker: handle is remembered. */
  const picked = await m.pickMarkdownFile();
  ok(fileCalls[0].multiple === false && fileCalls[0].types[0].accept['text/markdown'].includes('.md'),
    'showOpenFilePicker: md types, single file');
  ok(picked.handle === mdHandle && picked.file.name === 'sample.md', 'md file + handle returned');
  ok(await m.getLastMdFileHandle() === mdHandle, 'md handle remembered');

  /* Now 连接文件夹: startIn must be the md file handle (its directory). */
  r = await m.pickImageFolder({ dir: 'images' });
  ok(dirCalls[1].startIn === mdHandle, 'after md import: showDirectoryPicker startIn = md file handle');
  ok(r.startIn === 'sample.md', 'report names startIn source');

  /* Stale handle: picker throws -> retry once at downloads, no Abort retry. */
  let attempts = 0;
  globalThis.window.showDirectoryPicker = async (opts) => {
    attempts++; dirCalls.push(opts);
    if (attempts === 1) throw new TypeError('stale handle');
    return dirHandle;
  };
  r = await m.pickImageFolder({ dir: 'images' });
  ok(attempts === 2 && dirCalls[2].startIn === mdHandle && dirCalls[3].startIn === 'downloads',
    'stale startIn handle: retry at downloads');

  globalThis.window.showDirectoryPicker = async () => {
    const e = new Error('cancelled'); e.name = 'AbortError'; throw e;
  };
  let aborted = false;
  try { await m.pickImageFolder({}); } catch (e) { aborted = e.name === 'AbortError'; }
  ok(aborted, 'user cancel (AbortError) not retried');

  console.log(`\n${n} picker assertions passed`);
})().catch((e) => { console.error(e); process.exit(1); });
