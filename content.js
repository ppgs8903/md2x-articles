/* md2x-articles content script (ISOLATED world): injects MAIN-world injector and bridges messages.
   Safe to re-inject via chrome.scripting after install/update without page refresh:
   a newer version replaces the old message listener instead of stacking duplicates. */
(function () {
  'use strict';
  const VERSION = '1.0.0';
  if (window.__md2xContent === VERSION) return;
  window.__md2xContent = VERSION;

  const inject = (file, done) => {
    const s = document.createElement('script');
    s.src = chrome.runtime.getURL(file);
    s.onload = () => { s.remove(); if (done) done(); };
    s.onerror = () => { s.remove(); if (done) done(); };
    (document.head || document.documentElement).appendChild(s);
  };
  /* Always inject the current injector: it removes its previous message
     handler before registering, so listeners never stack. (Keeping the old
     injector until refresh meant pacing/dedupe fixes silently never applied
     on already-open X pages — user saw continuous uploads after updating.) */
  inject('shared.js', () => inject('injector.js'));

  let seq = 0;
  const pending = new Map();
  if (window.__md2xMsgHandler) window.removeEventListener('message', window.__md2xMsgHandler);
  window.__md2xMsgHandler = (e) => {
    if (e.source !== window || e.origin !== location.origin || !e.data) return;
    if (e.data.source === 'md2x-articles-progress') {
      try { chrome.runtime.sendMessage({ source: 'md2x-articles-progress', info: e.data.info }); } catch (err) { /* panel closed */ }
      return;
    }
    if (e.data.source !== 'md2x-articles-injector') return;
    const cb = pending.get(e.data.id);
    if (cb) { pending.delete(e.data.id); cb(e.data.result); }
  };
  window.addEventListener('message', window.__md2xMsgHandler);

  function ask(type, payload) {
    return new Promise((resolve) => {
      const id = ++seq;
      pending.set(id, resolve);
      window.postMessage({ source: 'md2x-articles-content', id, type, payload }, '*');
      const timeout = (type === 'probe' || type === 'stop') ? 6000 : 600000; /* serial image queue + pacing can take minutes */
      setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id);
          resolve({
            ok: false, code: 'injector-no-response',
            error: '注入脚本无响应（页面可能刚刷新或脚本被拦截）。',
            next: '刷新 X 编辑页后重试；还不行把诊断报告回贴。',
          });
        }
      }, timeout);
    });
  }

  if (window.__md2xRuntimeHandler) {
    try { chrome.runtime.onMessage.removeListener(window.__md2xRuntimeHandler); } catch (e) { /* old context gone */ }
  }
  const seenImportIds = window.__md2xSeenImports || (window.__md2xSeenImports = new Set());
  window.__md2xRuntimeHandler = (msg, sender, sendResponse) => {
    if (!msg || msg.source !== 'md2x-articles-panel') return;
    /* Drop duplicate forwarding of the same importId (old+new content
       listeners both receiving one panel message). */
    if (msg.type === 'import' && msg.payload && msg.payload.importId) {
      if (seenImportIds.has(msg.payload.importId)) {
        sendResponse({ ok: false, code: 'duplicate-import', error: '同一导入请求重复到达，已忽略第二次。', report: [] });
        return;
      }
      seenImportIds.add(msg.payload.importId);
      if (seenImportIds.size > 50) seenImportIds.delete(seenImportIds.values().next().value);
    }
    ask(msg.type, msg.payload).then(sendResponse);
    return true;
  };
  chrome.runtime.onMessage.addListener(window.__md2xRuntimeHandler);
})();
