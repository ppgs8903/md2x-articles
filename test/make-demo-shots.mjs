/* Regenerate site demo images from the real panel (current name/icon/UI),
   generic sample article, 420x600 @2x = 840x1200. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const chrome = process.env.HOME + '/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome';
const port = 9345;
const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox',
  '--remote-debugging-port=' + port, '--window-size=500,800', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
  const shot = async (name) => { await ev(`window.scrollTo(0,0);const t=document.querySelector('textarea.editor');if(t)t.scrollTop=0;`); await sleep(250);
    const s = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(new URL('../site/assets/' + name, import.meta.url), Buffer.from(s.data, 'base64'));
    console.log('shot', name);
  };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 420, height: 600, deviceScaleFactor: 2, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__listeners = [];
    window.chrome = {
      storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {} } },
      runtime: { onMessage: { addListener: (fn) => window.__listeners.push(fn), removeListener: () => {} },
        getURL: (f) => f },
      tabs: { query: async () => [{ id: 1, active: true, lastAccessed: 1 }],
        sendMessage: async (tabId, msg) => {
          if (msg.type === 'probe') return { ok: true, injectorVersion: '1.0.0', inArticles: true, pageKind: 'edit',
            path: '/compose/articles/edit/123', bodyFound: true, titleFound: true,
            structure: { ok: true, lexicalBody: true, titlePart: true, coverInputs: 1, bodyInputs: 2, issues: [] },
            existing: { textLen: 0, imgCount: 0 }, hint: '已定位正文编辑区，可以导入' };
          if (msg.type === 'import') {
            const emit = (info) => window.__listeners.forEach((fn) => fn({ source: 'md2x-articles-progress', info }));
            emit({ percent: 57, phase: '', status: 'waiting-confirm', index: 2, total: 3, name: 'street.jpg', waitedSec: 2 });
            await new Promise((r) => setTimeout(r, 60000));
            return { ok: true, report: [], log: [] };
          }
          return { ok: true };
        },
        onUpdated: { addListener: () => {}, removeListener: () => {} },
        onActivated: { addListener: () => {}, removeListener: () => {} } },
      scripting: { executeScript: async () => {} },
    };` });
  await send('Page.navigate', { url: 'http://127.0.0.1:8931/md2x-articles/sidepanel.html' });
  await sleep(3000);
  const img = (n) => `images/${n}`;
  const md = ['# 周末城市漫步指南', '', '## 清晨的老街', '',
    '清晨的街道还没醒透，**第一杯咖啡**要慢慢喝。', '',
    `![老街清晨](${img('street.jpg')})`, '',
    '## 三个值得停留的地方', '', '- 街角的旧书店', '- 河边的步行道', '- 屋顶花园', '',
    `![河边步行道](${img('river.jpg')})`, '',
    '> 城市的美，一半在路上。', '',
    `![屋顶花园](${img('garden.jpg')})`, ''].join('\n');
  await ev(`document.querySelector('textarea.editor').focus()`);
  await send('Input.insertText', { text: md });
  await sleep(1200);
  await shot('demo-edit.png');
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='选择封面').click()`);
  await sleep(1500);
  await shot('demo-cover.png');
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='关闭').click()`);
  await sleep(400);
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='导入到 X').click()`);
  await sleep(2500);
  await shot('demo-progress.png');
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.innerText.trim()==='设置').click()`);
  await sleep(800);
  await shot('demo-settings.png');
  console.log('DEMO-SHOTS DONE');
  ws.close();
} finally { proc.kill(); }
