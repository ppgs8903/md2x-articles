/* Local image registry + remembered image folders.
   Files come from File System Access folder picker or drag-drop, keyed by
   file name and relative-path variants so Markdown paths like
   images/01-cover.jpg match whether the user picked the
   images folder itself or its parent.

   Folder memory: the picked FileSystemDirectoryHandle is stored in
   IndexedDB (handles are structured-cloneable). Next time Markdown needs
   the same folder, permission is re-checked: granted -> files register
   automatically with no picker; prompt -> one click on 恢复 re-grants.
   Browser security: the FIRST authorization must be a user click; a page
   can never silently read a local folder by path. */
const byKey = new Map();
const norm = (p) => String(p || '').replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase();
const base = (p) => norm(p).split('/').pop();

export function registerFile(file, relPath) {
  if (!file || !/^image\//.test(file.type || '') && !/\.(png|jpe?g|gif|webp|avif)$/i.test(file.name)) return false;
  byKey.set(base(file.name), file);
  if (relPath) {
    byKey.set(norm(relPath), file);
    const parts = norm(relPath).split('/');
    for (let i = 1; i < parts.length; i++) byKey.set(parts.slice(i).join('/'), file);
  }
  return true;
}
export function findLocalImage(src) {
  return byKey.get(norm(src)) || byKey.get(base(src)) || null;
}
export function localImageCount() {
  return new Set(byKey.values()).size;
}

/* ---------- Markdown path -> needed folder (pure, unit-tested) ---------- */
/* images/01-cover.jpg -> {dir:'images', name:'images'}
   assets/img/a.png -> {dir:'assets/img', name:'img'} ; a.png / remote / data -> null */
export function folderForSrc(src) {
  const s = String(src || '').trim();
  if (!s || /^(https?:|data:|blob:)/i.test(s)) return null;
  let p = s.split(/[?#]/)[0].replace(/\\/g, '/').replace(/^\.\//, '');
  try { p = decodeURIComponent(p); } catch (e) { /* keep raw */ }
  const parts = p.split('/').filter((x) => x && x !== '.');
  if (parts.length < 2) return null;
  const dirParts = parts.slice(0, -1).filter((x) => x !== '..');
  if (!dirParts.length) return null;
  return { dir: dirParts.join('/'), name: dirParts[dirParts.length - 1] };
}
/* Unique folders a set of image segments needs, with counts. */
export function neededImageFolders(images) {
  const map = new Map();
  (images || []).forEach((im) => {
    if (im.imgKind && im.imgKind !== 'local') return;
    const f = folderForSrc(im.src);
    if (!f) return;
    const key = f.dir.toLowerCase();
    if (map.has(key)) map.get(key).count++;
    else map.set(key, { ...f, count: 1 });
  });
  return [...map.values()];
}

/* ---------- IndexedDB handle store ---------- */
const DB_NAME = 'markflow-fix';
const STORE = 'folder-handles';
function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no-indexeddb')); return; }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE, { keyPath: 'key' }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idb(op, arg) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, op === 'getAll' || op === 'get' ? 'readonly' : 'readwrite');
    const store = tx.objectStore(STORE);
    const req = op === 'getAll' ? store.getAll() : op === 'get' ? store.get(arg)
      : op === 'put' ? store.put(arg) : op === 'delete' ? store.delete(arg) : store.clear();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}
/* Remember a picked folder under its own name and, when known, the Markdown
   dir it satisfied (so assets/img matches a picked "img" folder and back). */
export async function rememberFolder(handle, opts = {}) {
  const keys = new Set([norm(handle.name)]);
  if (opts.dir) { keys.add(norm(opts.dir)); keys.add(base(opts.dir)); }
  if (opts.isDefault) keys.add('__default__');
  for (const key of keys) {
    await idb('put', { key, name: handle.name, dir: opts.dir || '', isDefault: !!opts.isDefault, handle, at: Date.now() });
  }
  return handle.name;
}
export async function listRememberedFolders() {
  try {
    const all = await idb('getAll');
    const seen = new Map();
    (all || []).forEach((r) => {
      if (r.key === '__default__' || r.key === '__mdfile__') return;
      const id = norm(r.name);
      if (!seen.has(id)) seen.set(id, { name: r.name, dir: r.dir || '', at: r.at || 0 });
    });
    return [...seen.values()].sort((a, b) => b.at - a.at);
  } catch (e) { return []; }
}
export async function clearRememberedFolders(name) {
  try {
    if (!name) {
      /* Clear folders only; keep the last .md file handle (picker start dir). */
      const all = await idb('getAll');
      for (const r of all || []) if (r.key !== '__mdfile__') await idb('delete', r.key);
      return;
    }
    const all = await idb('getAll');
    for (const r of all || []) if (norm(r.name) === norm(name)) await idb('delete', r.key);
  } catch (e) { /* ignore */ }
}
async function handleFor(dirOrName) {
  if (!dirOrName) return null;
  for (const key of [norm(dirOrName), base(dirOrName)]) {
    try { const r = await idb('get', key); if (r && r.handle) return r; } catch (e) { /* try next */ }
  }
  return null;
}
async function permissionOf(handle, request) {
  if (!handle.queryPermission) return 'granted';
  let p = await handle.queryPermission({ mode: 'read' });
  if (p !== 'granted' && request && handle.requestPermission) {
    p = await handle.requestPermission({ mode: 'read' });
  }
  return p;
}

async function walkDir(handle, prefix, depth) {
  let n = 0;
  if (depth > 3) return n;
  for await (const entry of handle.values()) {
    const rel = prefix ? prefix + '/' + entry.name : entry.name;
    if (entry.kind === 'file') {
      const f = await entry.getFile();
      if (registerFile(f, rel)) n++;
    } else if (entry.kind === 'directory') {
      n += await walkDir(entry, rel, depth + 1);
    }
  }
  return n;
}
async function registerHandle(handle) {
  return walkDir(handle, handle.name, 0);
}

/* Try to auto-connect remembered folders for the dirs Markdown needs.
   request=false: only already-granted permission (no prompt, safe on load).
   Returns [{dir, name, status:'connected'|'needs-restore'|'not-remembered', count}] */
export async function restoreFoldersFor(dirs, opts = {}) {
  const out = [];
  for (const d of dirs || []) {
    const dir = typeof d === 'string' ? d : d.dir;
    const rec = await handleFor(dir);
    if (!rec) { out.push({ dir, name: base(dir), status: 'not-remembered', count: 0 }); continue; }
    const perm = await permissionOf(rec.handle, !!opts.request);
    if (perm !== 'granted') { out.push({ dir, name: rec.name, status: 'needs-restore', count: 0 }); continue; }
    const count = await registerHandle(rec.handle);
    out.push({ dir, name: rec.name, status: 'connected', count });
  }
  return out;
}
/* Default folder (settings): auto-register when permission still granted. */
export async function restoreDefaultFolder(opts = {}) {
  const rec = await handleFor('__default__');
  if (!rec) return null;
  const perm = await permissionOf(rec.handle, !!opts.request);
  if (perm !== 'granted') return { name: rec.name, status: 'needs-restore', count: 0 };
  const count = await registerHandle(rec.handle);
  return { name: rec.name, status: 'connected', count };
}

/* ---------- Picker start directory (startIn) ----------
   User requirement: clicking 连接文件夹 must open the picker AT the
   Markdown file's folder, so they can pick images right there.
   Priority: last imported .md file handle (opens at its directory) ->
   remembered folder for this Markdown dir -> most recently remembered
   folder -> settings default folder -> 'downloads'. Pasted text has no
   file location, so it falls through to remembered/downloads.
   Pure chooser, unit-tested with mock pickers. */
export function chooseStartIn(c = {}) {
  return c.mdFileHandle || c.sameDirHandle || c.recentHandle || c.defaultHandle || 'downloads';
}
let lastMdFileHandle = null; /* in-memory; also persisted in IndexedDB */
export async function rememberMdFileHandle(handle) {
  if (!handle || handle.kind !== 'file') return;
  lastMdFileHandle = handle;
  try {
    await idb('put', { key: '__mdfile__', name: handle.name, dir: '', isDefault: false, handle, at: Date.now() });
  } catch (e) { /* memory is best-effort */ }
}
export async function getLastMdFileHandle() {
  if (lastMdFileHandle) return lastMdFileHandle;
  try {
    const r = await idb('get', '__mdfile__');
    if (r && r.handle) { lastMdFileHandle = r.handle; return r.handle; }
  } catch (e) { /* fall through */ }
  return null;
}
async function recentFolderHandle() {
  try {
    const all = await idb('getAll');
    const recs = (all || []).filter((r) => r.handle && r.key !== '__mdfile__' && r.key !== '__default__')
      .sort((a, b) => (b.at || 0) - (a.at || 0));
    return recs.length ? recs[0].handle : null;
  } catch (e) { return null; }
}
export async function resolvePickerStartIn(opts = {}) {
  const sameDir = opts.dir ? await handleFor(opts.dir) : null;
  const def = await handleFor('__default__');
  return chooseStartIn({
    sameDirHandle: sameDir && sameDir.handle,
    mdFileHandle: await getLastMdFileHandle(),
    recentHandle: await recentFolderHandle(),
    defaultHandle: def && def.handle,
  });
}
/* A stale persisted handle can make the picker throw; retry once at
   'downloads'. AbortError (user cancelled) is never retried. */
async function pickerWithStartIn(open, startIn) {
  try { return await open(startIn); }
  catch (e) {
    if (e && e.name === 'AbortError') throw e;
    if (startIn === 'downloads') throw e;
    return open('downloads');
  }
}

/* Pick a folder with File System Access; remembers the handle.
   opts: {dir: markdown dir it satisfies, isDefault} */
export async function pickImageFolder(opts = {}) {
  if (!window.showDirectoryPicker) throw new Error('no-fs-access');
  /* If this exact folder is remembered, re-grant instead of showing picker. */
  if (opts.dir) {
    const rec = await handleFor(opts.dir);
    if (rec) {
      const perm = await permissionOf(rec.handle, true);
      if (perm === 'granted') {
        const count = await registerHandle(rec.handle);
        await rememberFolder(rec.handle, opts);
        return { folder: rec.name, count, restored: true };
      }
    }
  }
  const startIn = await resolvePickerStartIn(opts);
  const handle = await pickerWithStartIn(
    (s) => window.showDirectoryPicker({ mode: 'read', startIn: s }), startIn);
  const count = await registerHandle(handle);
  try { await rememberFolder(handle, opts); } catch (e) { /* memory is best-effort */ }
  return { folder: handle.name, count, restored: false, startIn: typeof startIn === 'string' ? startIn : (startIn.name || 'handle') };
}

/* Import .md via showOpenFilePicker so we keep the file handle: the next
   image-folder picker then opens at the .md file's directory (startIn).
   Throws 'no-fs-access' when unsupported (caller falls back to <input>). */
export async function pickMarkdownFile() {
  if (!window.showOpenFilePicker) throw new Error('no-fs-access');
  const startIn = chooseStartIn({
    mdFileHandle: await getLastMdFileHandle(),
    recentHandle: await recentFolderHandle(),
    defaultHandle: ((await handleFor('__default__')) || {}).handle,
  });
  const [handle] = await pickerWithStartIn((s) => window.showOpenFilePicker({
    startIn: s,
    multiple: false,
    types: [{ description: 'Markdown', accept: { 'text/markdown': ['.md', '.markdown'], 'text/plain': ['.txt'] } }],
  }), startIn);
  if (!handle) throw new Error('no-file');
  await rememberMdFileHandle(handle);
  return { file: await handle.getFile(), handle };
}
export function registerFileList(files) {
  let n = 0;
  Array.from(files || []).forEach((f) => {
    if (registerFile(f, f.webkitRelativePath || f.name)) n++;
  });
  return n;
}
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}
/* Resolve image segments for import: local -> dataUrl from matched file,
   dataURI -> itself, remote -> left for injector to fetch. */
export async function resolveSegments(segments) {
  const out = [];
  for (const seg of segments) {
    if (seg.type !== 'image') { out.push(seg); continue; }
    if (seg.imgKind === 'data') { out.push({ ...seg, dataUrl: seg.src }); continue; }
    if (seg.imgKind === 'local') {
      const f = findLocalImage(seg.src);
      if (f) out.push({ ...seg, dataUrl: await fileToDataUrl(f), matchedName: f.name });
      else out.push({ ...seg, unresolved: true });
      continue;
    }
    out.push(seg);
  }
  return out;
}
