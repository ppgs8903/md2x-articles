/* md2x-articles - shared utilities (zero dependencies).
   Loaded before markdown.js/sidepanel.js in the side panel, and injected
   before injector.js in the MAIN world by content.js. Also require()-able in Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Md2xShared = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const $ = (id, doc) => (doc || document).getElementById(id);
  const $$ = (sel, doc) => Array.from((doc || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* Storage: chrome.storage.local in the extension, localStorage fallback (preview/tests). */
  const store = {
    async get(k) {
      if (typeof chrome !== 'undefined' && chrome.storage) return (await chrome.storage.local.get(k))[k];
      try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return undefined; }
    },
    async remove(k) {
      if (typeof chrome !== 'undefined' && chrome.storage) return chrome.storage.local.remove(k);
      try { localStorage.removeItem(k); } catch (e) { /* ignore */ }
    },
    async set(k, v) {
      if (typeof chrome !== 'undefined' && chrome.storage) return chrome.storage.local.set({ [k]: v });
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ }
    },
  };

  const pad = (n) => String(n).padStart(2, '0');
  function fmtDateTime(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function textStats(md) {
    const s = String(md || '');
    return { chars: s.replace(/\s/g, '').length, lines: s ? s.split('\n').length : 0 };
  }
  /* Send a message to the X tab's content script; resolves {ok:false,error,code,next} instead of throwing.
     If the content script isn't there (extension installed/updated but X page not refreshed),
     inject content.js via chrome.scripting and retry once automatically. */
  async function askXPage(type, payload) {
    if (typeof chrome === 'undefined' || !chrome.tabs) return { ok: false, code: 'preview', error: '不在扩展环境中（预览模式）' };
    let tabs = await chrome.tabs.query({ url: ['*://x.com/*'], active: true, lastFocusedWindow: true });
    if (!tabs.length) tabs = await chrome.tabs.query({ url: ['*://x.com/*'] });
    tabs.sort((a, b) => (b.active - a.active) || (b.lastAccessed || 0) - (a.lastAccessed || 0));
    const tab = tabs[0];
    if (!tab) return { ok: false, code: 'no-x-tab', error: '没找到打开的 X 标签页。', next: '先打开 x.com → Articles → Write 进入编辑页，再导入。' };
    const send = (t, pl) => chrome.tabs.sendMessage(tab.id, { source: 'md2x-articles-panel', type: t || type, payload: pl || payload });
    const EXPECTED = '1.0.0';
    try {
      if (type === 'import' && chrome.scripting && chrome.scripting.executeScript) {
        /* Stale-injector guard: an X page opened before an update may still
           run old injector code (no pacing/dedupe). Probe version first;
           if stale, inject current content.js, then send import ONCE. */
        try {
          const pr = await send('probe', {});
          if (!pr || pr.injectorVersion !== EXPECTED) {
            await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
            await sleep(500);
          }
        } catch (e0) { /* probe failed: fall through to send/inject-retry below */ }
      }
      return await send();
    } catch (e1) {
      /* Import send uncertainty: if the message may already have been
         delivered (any error other than 'no receiving end'), resending
         the same importId is exactly the duplicate-send the injector
         lock had to reject (user log same=true). Only auto-inject+resend
         when the content script provably was not there. */
      const msg = String((e1 && e1.message) || e1);
      const notDelivered = /could not establish connection|receiving end does not exist|no tab with id/i.test(msg);
      if (type === 'import' && !notDelivered) {
        return { ok: false, code: 'import-send-uncertain',
          error: '导入消息发送结果不确定（' + msg + '），为防重复导入未重发。',
          next: '看 X 编辑器是否正在导入/已导入；没有再手动点一次导入。' };
      }
      /* Most common cause: page was open before install/update, content script never injected. */
      if (chrome.scripting && chrome.scripting.executeScript) {
        try {
          await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
          await sleep(450); /* let content.js inject shared.js + injector.js into MAIN world */
          const r = await send();
          if (r && typeof r === 'object') r.autoInjected = true;
          return r;
        } catch (e2) {
          return { ok: false, code: 'inject-failed', error: '页面没注入且自动注入失败（' + e2.message + '）。', next: '刷新 X 编辑页后重试；还不行把诊断报告回贴。' };
        }
      }
      return { ok: false, code: 'no-content-script', error: '连不上 X 页面脚本（' + e1.message + '）。', next: '刷新 X 编辑页后重试。' };
    }
  }
  /* Copy with fallbacks: async clipboard -> execCommand('copy') on a temp textarea.
     Returns true/false; callers should also show the text in a selectable textarea. */
  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
      throw new Error('no async clipboard');
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
        const ok = document.execCommand('copy');
        ta.remove();
        return !!ok;
      } catch (e2) { return false; }
    }
  }
  return { $, $$, esc, sleep, clamp, debounce, store, fmtDateTime, textStats, askXPage, copyText };
});
