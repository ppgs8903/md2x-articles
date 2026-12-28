/* v1.0.0 wide-panel sim: content fluid full-width at 320/420/600/800,
   COVER/DIR chips fixed width (not stretched), no side blank bands. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const chrome = process.env.HOME + '/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome';
const port = 9343;
const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox',
  '--remote-debugging-port=' + port, '--window-size=900,1100', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = true;
const check = (name, cond, extra) => { console.log((cond ? 'PASS' : 'FAIL'), name, extra || ''); if (!cond) pass = false; };
try {
  let targets;
  for (let i = 0; i < 50; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; }
    catch { await sleep(200); }
  }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
  const send = (method, params = {}) => new Promise((res) => {
    const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__listeners = [];
    window.chrome = {
      storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {} } },
      runtime: { onMessage: { addListener: (fn) => window.__listeners.push(fn), removeListener: () => {} },
        getURL: (f) => f },
      tabs: { query: async () => [{ id: 1, active: true, lastAccessed: 1 }],
        sendMessage: async (tabId, msg) => {
          if (msg.type === 'probe') return { ok: true, injectorVersion: '1.0.0', inArticles: true, pageKind: 'edit',
            path: '/compose/articles/edit/2137400758433959936', bodyFound: true, titleFound: true,
            structure: { ok: true, lexicalBody: true, titlePart: true, coverInputs: 1, bodyInputs: 2, issues: [] },
            existing: { textLen: 0, imgCount: 0 }, hint: '已定位正文编辑区，可以导入' };
          return { ok: true };
        },
        onUpdated: { addListener: () => {}, removeListener: () => {} },
        onActivated: { addListener: () => {}, removeListener: () => {} } },
      scripting: { executeScript: async () => {} },
    };` });
  await send('Page.navigate', { url: 'http://127.0.0.1:8931/md2x-articles/sidepanel.html' });
  await sleep(3000);
  for (const w of [320, 420, 600, 800]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: 1100, deviceScaleFactor: 1, mobile: false });
    await sleep(400);
    const r = await ev(`(()=>{const vw=innerWidth;
      const rect=(s)=>{const e=document.querySelector(s);if(!e)return null;const x=e.getBoundingClientRect();
        return{left:Math.round(x.left),right:Math.round(x.right),w:Math.round(x.width)};};
      const chips=[...document.querySelectorAll('.asset-chip')].map(e=>Math.round(e.getBoundingClientRect().width));
      const btns=[...document.querySelectorAll('.footer button')].map(b=>{const x=b.getBoundingClientRect();
        return{t:b.innerText.trim(),left:Math.round(x.left),right:Math.round(x.right)};});
      return {vw, overflow:document.documentElement.scrollWidth>vw+1,
        app:rect('.app'), card:rect('.card'), footerInner:rect('.footer-inner'),
        chips, btns, btnTruncated:btns.some(b=>b.right>vw+1||b.left<-1)};})()`);
    console.log('WIDTH', w, JSON.stringify(r));
    check(w + ' no h-overflow', !r.overflow);
    check(w + ' app fluid full width', r.app && r.app.w >= w - 16 && r.app.left <= 1, JSON.stringify(r.app));
    check(w + ' card uses width (side gap<=32)', r.card && r.card.left <= 32 && (w - r.card.right) <= 47, JSON.stringify(r.card));
    check(w + ' footer fluid full width', r.footerInner && r.footerInner.w >= w - 16, JSON.stringify(r.footerInner));
    const expectChip = w <= 360 ? 40 : 47;
    check(w + ' chips fixed ' + expectChip + 'px', r.chips.length >= 2 && r.chips.every((c) => c === expectChip), 'chips=' + r.chips.join(','));
    check(w + ' footer buttons not truncated', !r.btnTruncated, JSON.stringify(r.btns));
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot && shot.data) writeFileSync(new URL(`./wide-responsive-${w}.png`, import.meta.url), Buffer.from(shot.data, 'base64'));
  }
  console.log(pass ? 'WIDE-RESPONSIVE-SIM PASS' : 'WIDE-RESPONSIVE-SIM FAIL');
  ws.close(); if (!pass) process.exitCode = 1;
} finally { proc.kill(); }
