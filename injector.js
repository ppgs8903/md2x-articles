/* md2x-articles injector - runs in MAIN world of x.com.
   Multi-strategy editor location + multi-channel write, with honest diagnostics.
   Never publishes. Never reads account/cookies/tokens. */
(function () {
  'use strict';
  if (window.__md2xInjector === '1.0.0') return;
  window.__md2xInjector = '1.0.0';
  const INJECTOR_VERSION = '1.0.0';
  try { localStorage.removeItem('md2xImportLock'); } catch (e) { /* fresh page: no import running */ }
  window.__md2xStopRequested = false;
  const shared = window.Md2xShared || {};
  const sleep = shared.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)));
  /* --- Import log: DEBUG/INFO/WARN/ERROR, no article full text ---
     Only segment index / char count / hash prefix / image filename.
     Record level from settings (default INFO; DEBUG adds channel/snapshot). */
  const LOG_LEVELS = { DEBUG: 10, INFO: 20, WARN: 30, ERROR: 40 };
  let logCtx = null;
  function startLog(levelName) {
    logCtx = { t0: Date.now(), min: LOG_LEVELS.DEBUG, displayLevel: levelName || 'ERROR', lines: [] }; /* full buffer kept for diagnostics; panel filters by level (default ERROR) */
    window.__md2xLogLines = logCtx.lines;
    return logCtx;
  }
  function mfLog(level, event, detail) {
    if (!logCtx) startLog('INFO');
    if ((LOG_LEVELS[level] || 20) < logCtx.min) return;
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8) + '.' + String(now.getMilliseconds()).padStart(3, '0');
    const line = '[' + ts + ' +' + ((Date.now() - logCtx.t0) / 1000).toFixed(1) + 's] [' + level + '] ' + event + (detail ? ' ' + detail : '');
    logCtx.lines.push(line);
    if (logCtx.lines.length > 2000) logCtx.lines.splice(0, logCtx.lines.length - 2000);
  }
  const hashPrefix = (t) => { let h = 5381; const str = String(t || ''); for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h.toString(16).padStart(8, '0').slice(0, 8); };

  function describe(el) {
    const r = el.getBoundingClientRect();
    return {
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute('role') || '',
      testid: el.getAttribute('data-testid') || '',
      ariaLabel: el.getAttribute('aria-label') || '',
      placeholder: el.getAttribute('placeholder') || el.getAttribute('data-placeholder') || el.getAttribute('aria-placeholder') || '',
      contentEditable: el.getAttribute('contenteditable'),
      cls: String(el.className || '').slice(0, 120),
      w: Math.round(r.width), h: Math.round(r.height),
      textLen: (el.innerText || el.value || '').trim().length,
      isDraft: el.classList && (el.classList.contains('public-DraftEditor-content') || !!el.closest('.DraftEditor-root')),
    };
  }
  /* Deep query: light DOM + open shadow roots + same-origin iframes. */
  function deepAll(sel, root, out, depth) {
    root = root || document; out = out || []; depth = depth || 0;
    if (depth > 6) return out;
    try { root.querySelectorAll(sel).forEach((el) => out.push(el)); } catch (e) { /* bad root */ }
    try {
      root.querySelectorAll('*').forEach((el) => {
        if (el.shadowRoot) deepAll(sel, el.shadowRoot, out, depth + 1);
        if (el.tagName === 'IFRAME') { try { if (el.contentDocument) deepAll(sel, el.contentDocument, out, depth + 1); } catch (e) { /* cross-origin */ } }
      });
    } catch (e) { /* ignore */ }
    return out;
  }
  const EDITABLE_SEL = [
    '[contenteditable="true"]', '[contenteditable=""]', '[contenteditable="plaintext-only"]',
    '[role="textbox"]', 'textarea', 'input[type="text"]', 'input:not([type])',
    '[data-lexical-editor]', '.tiptap', '.ProseMirror', '[data-slate-editor]',
    '[aria-multiline="true"]', '[spellcheck="true"]',
    '[data-testid*="editor" i]', '[data-testid*="compose" i]', '[data-testid*="article" i]',
  ].join(',');
  function visible(el) {
    const r = el.getBoundingClientRect();
    if (r.width <= 40 || r.height <= 14) return false;
    const st = getComputedStyle(el);
    return st.visibility !== 'hidden' && st.display !== 'none' && st.opacity !== '0' && !el.disabled && !el.readOnly;
  }
  function candidates() {
    const seen = new Set();
    return deepAll(EDITABLE_SEL).filter((el) => {
      if (seen.has(el)) return false; seen.add(el);
      return visible(el);
    });
  }
  /* Large text-ish blocks that might become editable after click/focus (diagnostics + activation). */
  function largeTextBlocks() {
    return deepAll('div,section,article,p').filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 280 || r.height < 60) return false;
      const k = kw(el);
      return /article|write|story|tell|正文|开始写作|開始寫作|placeholder/.test(k) ||
        el.querySelector('[data-placeholder],[aria-placeholder]') != null;
    }).slice(0, 12);
  }
  const kw = (el) => ((el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('placeholder') || '') +
    ' ' + (el.getAttribute('data-placeholder') || '') + ' ' + (el.getAttribute('aria-placeholder') || '') +
    ' ' + (el.getAttribute('data-testid') || '') + ' ' + String(el.className || '')).toLowerCase();
  function isEditorLike(el) {
    return el.isContentEditable || el.getAttribute('role') === 'textbox' ||
      el.hasAttribute('data-lexical-editor') || el.hasAttribute('data-slate-editor') ||
      el.classList.contains('tiptap') || el.classList.contains('ProseMirror') ||
      el.tagName === 'TEXTAREA';
  }
  function locate() {
    const els = candidates();
    let titleEl = null, titleScore = -1;
    els.forEach((el) => {
      const k = kw(el); let s = -1;
      if (/title|标题|標題/.test(k) && !/subtitle|副标题/.test(k)) s = 100;
      else if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el.getBoundingClientRect().height < 90 && !/search|搜索|搜尋/.test(k)) s = 10;
      else if (el.isContentEditable && el.getBoundingClientRect().height < 80 && /add a title|标题/.test(k)) s = 90;
      if (s > titleScore) { titleScore = s; titleEl = el; }
    });
    if (titleScore < 10) titleEl = null;
    let bodyEl = null, bodyScore = -Infinity;
    els.forEach((el) => {
      if (el === titleEl) return;
      const k = kw(el), r = el.getBoundingClientRect();
      if (/search|搜索|搜尋|chat|message|reply|回复|回覆|post text|what is happening|有什么新鲜事/.test(k) && !/article/.test(k)) return;
      let s = Math.min(r.width * r.height / 1000, 400);
      if (el.isContentEditable) s += 200;
      if (el.getAttribute('role') === 'textbox') s += 80;
      if (el.hasAttribute('data-lexical-editor') || el.hasAttribute('data-slate-editor')) s += 260;
      if (el.classList.contains('tiptap') || el.classList.contains('ProseMirror')) s += 260;
      if (el.getAttribute('aria-multiline') === 'true') s += 120;
      if (el.getAttribute('spellcheck') === 'true' && r.height > 80) s += 60;
      if (/article|write|story|body|content|正文|开始写作|開始寫作|tell your story|compose/.test(k)) s += 300;
      if (el.classList && el.classList.contains('public-DraftEditor-content')) s += 500;
      if (/title|标题|標題/.test(k)) s -= 500;
      if (el.tagName === 'INPUT') s -= 400;
      if (!isEditorLike(el)) s -= 350; /* spellcheck/testid-only blocks: last resort */
      if (s > bodyScore) { bodyScore = s; bodyEl = el; }
    });
    if (bodyEl && !isEditorLike(bodyEl) && bodyScore < 0) bodyEl = null;
    return { els, titleEl, bodyEl };
  }
  /* Some editors only mount/activate the editable node after click or focus.
     Focus (and if needed click) the most editor-looking large block, then re-locate.
     Never clicks buttons/links (no Write/Publish auto-click). */
  async function activateAndRelocate() {
    let loc = locate();
    if (loc.bodyEl) return loc;
    const pool = [...loc.els.filter((el) => el !== loc.titleEl), ...largeTextBlocks()];
    const ranked = pool
      .filter((el) => !/^(BUTTON|A)$/.test(el.tagName))
      .filter((el) => !/cover|upload|media|image|封面|上传|上傳/.test(kw(el)))
      .filter((el) => !(el.querySelector && el.querySelector('input[type="file"]')))
      .map((el) => { const r = el.getBoundingClientRect(); return { el, area: r.width * r.height, k: kw(el) }; })
      .sort((a, b) => (b.area - a.area));
    for (const { el } of ranked.slice(0, 5)) {
      try { el.scrollIntoView({ block: 'center' }); } catch (e) { /* ignore */ }
      try { el.focus(); } catch (e) { /* ignore */ }
      await sleep(150);
      loc = locate();
      if (loc.bodyEl) return loc;
      try { el.click(); } catch (e) { /* ignore */ }
      await sleep(300);
      loc = locate();
      if (loc.bodyEl) return loc;
    }
    return loc;
  }
  function findWriteButton() {
    const btns = deepAll('button,[role="button"],a').filter(visible);
    const hit = btns.find((el) => /^(write|写文章|寫文章|新建|create)$/i.test((el.innerText || el.getAttribute('aria-label') || '').trim())) ||
      btns.find((el) => /write/i.test(el.getAttribute('aria-label') || '') && /article/i.test(el.getAttribute('aria-label') || ''));
    if (!hit) return null;
    const r = hit.getBoundingClientRect();
    return { text: (hit.innerText || '').trim().slice(0, 40), ariaLabel: hit.getAttribute('aria-label') || '', x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  }
  function pageKind(bodyEl) {
    const path = location.pathname;
    if (!/\/compose\/articles/.test(path)) return 'not-articles';
    if (/\/compose\/articles\/(edit|new)/.test(path) || bodyEl) return 'edit';
    return 'list';
  }
  function probe() {
    const { els, titleEl, bodyEl } = locate();
    const draftRoot = !!document.querySelector('.DraftEditor-root,.public-DraftEditor-content,[data-block="true"]');
    const kind = pageKind(bodyEl);
    const writeBtn = kind === 'list' ? findWriteButton() : null;
    const existingState = bodyEl ? cleanBodyState(bodyEl, titleEl) : { text: '', chars: 0, imgs: 0 };
    /* Known-structure fingerprint (real editor HTML 2026-12-28):
       Lexical body data-article-part=body + data-lexical-editor,
       title textarea data-article-part=title, 1 cover file input
       (sr-only, jpeg/png/webp), 2 body media inputs (gif/mp4).
       If X redesigns again, structureOk=false and import STOPS —
       user decision: 改版了就不要上传，不要盲目上传。 */
    const coverInputs = deepAll('input[type="file"]').filter((el) =>
      (el.getAttribute('aria-hidden') === 'true' || /sr-only/.test(el.className || '')) &&
      /jpeg/.test(el.getAttribute('accept') || '') && !/gif|mp4/.test(el.getAttribute('accept') || ''));
    const structure = {
      lexicalBody: !!(bodyEl && bodyEl.getAttribute('data-article-part') === 'body' && bodyEl.hasAttribute('data-lexical-editor')),
      titlePart: !!(titleEl && titleEl.getAttribute('data-article-part') === 'title'),
      coverInputs: coverInputs.length,
      bodyInputs: findFileInputs().length,
    };
    structure.ok = structure.lexicalBody && structure.titlePart && structure.bodyInputs >= 1;
    structure.issues = [
      !structure.lexicalBody && '正文不是已知 Lexical 结构（data-article-part=body）',
      !structure.titlePart && '标题不是已知结构（data-article-part=title）',
      !structure.bodyInputs && '没找到正文媒体 file input',
    ].filter(Boolean);
    return {
      ok: true,
      injectorVersion: INJECTOR_VERSION,
      existing: {
        textLen: existingState.chars,
        imgCount: existingState.imgs,
        snippet: '', /* diagnostics must not carry article text */
        titleText: titleEl ? bodyText(titleEl).trim().slice(0, 40) : '',
      },
      url: location.href,
      path: location.pathname,
      pageKind: kind,
      inArticles: kind !== 'not-articles',
      isEditPage: kind === 'edit',
      draftDetected: draftRoot,
      editableCount: els.length,
      editables: els.map(describe),
      largeTextBlocks: largeTextBlocks().map(describe),
      writeButton: writeBtn,
      fileInputs: findFileInputs().map((el) => ({ ...describe(el), accept: el.getAttribute('accept') || '', multiple: !!el.multiple })),
      uploadButtons: findUploadButtons().map((el) => { const r = el.getBoundingClientRect(); return { text: (el.innerText || '').trim().slice(0, 40), ariaLabel: el.getAttribute('aria-label') || '', title: el.getAttribute('title') || '', x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }),
      structure,
      titleFound: !!titleEl, title: titleEl ? describe(titleEl) : null,
      bodyFound: !!bodyEl, body: bodyEl ? describe(bodyEl) : null,
      hint: kind === 'not-articles'
        ? '当前不在 Articles 页面：请打开 x.com → Articles → Write 进入编辑页'
        : kind === 'list'
          ? '你还在 Articles 列表页（没点 Write）：请点页面右上「Write」新建/打开草稿，进编辑页后再导入' + (writeBtn ? '（Write 按钮在页面坐标 x=' + writeBtn.x + ',y=' + writeBtn.y + '）' : '')
          : (!bodyEl
            ? '已在编辑页但没定位到正文区：诊断里已列出全部候选元素，请把诊断报告回贴，据此对准新版结构'
            : '已定位正文编辑区，可以导入'),
    };
  }

  function placeCaret(el, mode) {
    el.focus();
    const sel = window.getSelection();
    if (!sel) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    if (mode !== 'overwrite') range.collapse(false);
    sel.removeAllRanges(); sel.addRange(range);
  }
  function dispatchPaste(el, dt) {
    let ev;
    try { ev = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }); }
    catch (e) { ev = new Event('paste', { bubbles: true, cancelable: true }); }
    if (!ev.clipboardData) { try { Object.defineProperty(ev, 'clipboardData', { value: dt }); } catch (e) {} }
    el.dispatchEvent(ev);
    return ev.defaultPrevented;
  }
  const bodyText = (el) => (el.innerText || el.value || '');
  function expectedLinks(html) {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return Array.from(doc.querySelectorAll('a[href]')).map((a) => ({ href: a.getAttribute('href'), text: a.textContent }));
    } catch (e) { return []; }
  }
  /* If paste/insertHTML landed as plain text (editor stripped <a>), re-create
     each link by selecting its text and using the editor's createLink command. */
  async function repairLinks(el, seg) {
    const links = expectedLinks(seg.html);
    if (!links.length) return { total: 0, ok: 0 };
    let ok = 0;
    for (const link of links) {
      const present = Array.from(el.querySelectorAll('a[href]'))
        .some((a) => a.getAttribute('href') === link.href || a.href === link.href);
      if (present) { ok++; continue; }
      /* find last text node containing the link text */
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node = null, found = null;
      while ((node = walker.nextNode())) {
        const idx = node.nodeValue.lastIndexOf(link.text);
        if (idx >= 0 && !(node.parentElement && node.parentElement.closest('a'))) found = { node, idx };
      }
      if (!found) continue;
      const range = document.createRange();
      range.setStart(found.node, found.idx);
      range.setEnd(found.node, found.idx + link.text.length);
      const sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(range);
      el.focus();
      try { document.execCommand('createLink', false, link.href); } catch (e) { /* ignore */ }
      el.dispatchEvent(new InputEvent('input', { bubbles: true }));
      await sleep(120);
      if (Array.from(el.querySelectorAll('a[href]')).some((a) => a.getAttribute('href') === link.href || a.href === link.href)) ok++;
    }
    return { total: links.length, ok };
  }
  const isFrameworkEditor = (el) => el.classList.contains('public-DraftEditor-content') ||
    el.hasAttribute('data-lexical-editor') || el.hasAttribute('data-slate-editor') ||
    el.classList.contains('tiptap') || el.classList.contains('ProseMirror');
  /* --- Text duplicate guard ------------------------------------------------
     Real failure: whole paragraphs landed twice. Cause: paste actually
     landed but the old check (text length changed within 150ms) missed
     async framework editors (Draft/Lexical render later), so insertHTML /
     insertText wrote the same segment again. Fix mirrors the image guard:
     snapshot fingerprint occurrence counts BEFORE writing; after each
     channel, poll up to 2.5s for a fingerprint count to increase; landed
     = stop, never try another channel. */
  const normText = (t) => String(t || '').replace(/\s+/g, '');
  function segFingerprints(seg) {
    const lines = String(seg.text || '').split('\n').map((x) => normText(x.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, ''))).filter((x) => x.length >= 6);
    if (!lines.length) { const t = normText(seg.text); return t ? [t.slice(0, 60)] : []; }
    /* first + last substantial line: both must be checked, either landing counts */
    return Array.from(new Set([lines[0].slice(0, 80), lines[lines.length - 1].slice(0, 80)]));
  }
  const countNorm = (hay, needle) => needle ? hay.split(needle).length - 1 : 0;
  function snapshotText(el, seg) {
    const norm = normText(bodyText(el));
    const fps = segFingerprints(seg);
    return { fps, counts: fps.map((f) => countNorm(norm, f)), len: bodyText(el).length, normLen: norm.length };
  }
  function textLanded(el, snap) {
    const norm = normText(bodyText(el));
    if (snap.fps.some((f, i) => countNorm(norm, f) > snap.counts[i])) return true;
    /* fallback: substantial growth (editor reformatted text so fingerprint broke) */
    return norm.length - snap.normLen >= 20;
  }
  async function waitTextLanded(el, snap, ms) {
    const deadline = Date.now() + (ms || 2500);
    for (;;) {
      if (textLanded(el, snap)) return true;
      if (Date.now() >= deadline) return textLanded(el, snap);
      await sleep(150);
    }
  }
  async function writeHtmlSegment(el, seg) {
    if (seg._written) return 'already-written（未重复写）';
    const snap = snapshotText(el, seg);
    seg._fmtBase = { h: el.querySelectorAll('h1,h2,h3').length, strong: el.querySelectorAll('strong,b').length,
      a: el.querySelectorAll('a[href]').length, li: el.querySelectorAll('li').length,
      bq: el.querySelectorAll('blockquote').length, p: el.querySelectorAll('p').length };
    const tryPaste = async () => {
      /* Focus may sit in the title field (setTitle ran just before):
         paste handlers insert at the current selection, so make sure
         the caret is inside the body or text lands in the title. */
      const sel = window.getSelection();
      const anchor = sel && sel.anchorNode;
      if (!anchor || !(anchor === el || el.contains(anchor))) placeCaret(el, 'append');
      const dt = new DataTransfer();
      dt.setData('text/html', seg.html);
      dt.setData('text/plain', seg.text);
      dispatchPaste(el, dt);
      return waitTextLanded(el, snap, 2500);
    };
    const tryInsertHtml = async () => {
      if (textLanded(el, snap)) return true;
      el.focus(); placeCaret(el, 'append');
      if (document.execCommand && document.execCommand('insertHTML', false, seg.html)) {
        return waitTextLanded(el, snap, 1500);
      }
      return textLanded(el, snap);
    };
    let channel = '';
    if (isFrameworkEditor(el)) {
      if (await tryPaste()) channel = el.classList.contains('public-DraftEditor-content') ? 'draft-paste' : 'rich-paste';
      else if (await tryInsertHtml()) channel = 'insertHTML';
    } else {
      if (await tryInsertHtml()) channel = 'insertHTML';
      else if (await tryPaste()) channel = 'rich-paste';
    }
    if (!channel && !textLanded(el, snap)) {
      el.focus(); placeCaret(el, 'append');
      if (document.execCommand && document.execCommand('insertText', false, seg.text)) {
        channel = (await waitTextLanded(el, snap, 1200)) ? 'insertText' : 'insertText-unverified';
      } else {
        el.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: seg.text }));
        channel = (await waitTextLanded(el, snap, 1200)) ? 'beforeinput' : 'beforeinput-unverified';
      }
    }
    if (!channel) channel = 'already-landed（未重复写）';
    /* Format verification: text landing is not enough — Lexical merged
       per-paragraph pastes (real HTML: h2 1/7, p 12/34, blockquote 0/3,
       strong 8/8). Count format tags before/after and say so honestly. */
    const fmt = (root) => ({ h: root.querySelectorAll('h1,h2,h3').length, strong: root.querySelectorAll('strong,b').length,
      a: root.querySelectorAll('a[href]').length, li: root.querySelectorAll('li').length,
      bq: root.querySelectorAll('blockquote').length, p: root.querySelectorAll('p').length });
    const want = fmt(new DOMParser().parseFromString(seg.html, 'text/html').body);
    const got = fmt(el);
    const base = seg._fmtBase || { h: 0, strong: 0, a: 0, li: 0, bq: 0, p: 0 };
    const lost = ['h', 'strong', 'a', 'li', 'bq'].filter((k) => want[k] && got[k] - base[k] < want[k]);
    mfLog(lost.length ? 'WARN' : 'INFO', 'text.format', 'channel=' + channel +
      ' want=' + JSON.stringify(want) + ' gotDelta=' + JSON.stringify(Object.fromEntries(Object.keys(want).map((k) => [k, got[k] - base[k]]))) +
      (lost.length ? ' lost=' + lost.join(',') : ' 格式保留'));
    if (lost.length) channel += ' · 格式降级(' + lost.join('/') + '未保留)';
    if (/insertText|beforeinput/.test(channel)) channel += ' · 纯文本兜底，格式丢失';
    seg._written = true;
    const links = await repairLinks(el, seg);
    if (links.total) channel += ' · 链接 ' + links.ok + '/' + links.total;
    return channel;
  }
  /* --- Import clear (delete existing, verify empty, then write) -----------------------------------------------------
     Real failure v1.1.4: editor.clear verifiedEmpty=false on X. Old code
     only did selectAll+execCommand delete x4 and verified with raw
     innerText, which counts things that are not body content: Draft
     placeholder overlay ("Tell your story"), image-block Edit/× buttons,
     zero-width chars, and the title if it sits inside the body root.
     Framework editors (Draft/Lexical/ProseMirror/Slate) may also ignore
     synthetic selection deletion or async-restore deleted DOM.
     Fix: (1) verification counts only real body text (placeholder /
     buttons / atomic-block chrome / title subtree / zero-width excluded)
     plus non-cover images; (2) deletion strategies run serially, each
     followed by a settle poll that catches async restore; (3) every
     strategy and the residual summary (first 50 chars) are logged. */
  const ZW_RE = /[\u200B\u200C\u200D\uFEFF\u00A0]/g;
  const PLACEHOLDER_SEL = '.public-DraftEditorPlaceholder-root,[class*="placeholder" i],[data-placeholder-overlay]';
  function cleanBodyState(el, titleEl) {
    if (!el) return { text: '', chars: 0, imgs: 0, atomic: 0, empty: true, residual: '' };
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const t = String(el.value || '').replace(ZW_RE, ' ').trim();
      return { text: t, chars: t.replace(/\s+/g, '').length, imgs: 0, atomic: 0, empty: !t, residual: t.slice(0, 50) };
    }
    const placeholders = new Set();
    [el, ...el.querySelectorAll('[data-placeholder],[aria-placeholder],[placeholder]')].forEach((n) => {
      ['data-placeholder', 'aria-placeholder', 'placeholder'].forEach((a) => {
        const v = (n.getAttribute && n.getAttribute(a) || '').trim();
        if (v) placeholders.add(v);
      });
    });
    const excluded = (node) => {
      let n = node.parentElement;
      while (n && n !== el) {
        if (titleEl && (n === titleEl || titleEl.contains(n))) return true;
        if (n.matches && n.matches(PLACEHOLDER_SEL)) return true;
        if (n.tagName === 'BUTTON' || n.getAttribute('role') === 'button') return true;
        if (n.getAttribute('contenteditable') === 'false') return true; /* atomic block chrome; img counted separately */
        n = n.parentElement;
      }
      return false;
    };
    const parts = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (excluded(node)) continue;
      const t = node.nodeValue.replace(ZW_RE, ' ');
      if (placeholders.has(t.trim())) continue;
      if (t.trim()) parts.push(t.trim());
    }
    let text = parts.join(' ').replace(/\s+/g, ' ').trim();
    if (placeholders.has(text)) text = '';
    const imgs = Array.from(el.querySelectorAll('img')).filter((img) =>
      !(titleEl && titleEl.contains(img)) && !isCoverish(img) &&
      !(img.closest && img.closest('[class*="cover" i],[data-testid*="cover" i]'))).length;
    const atomic = Array.from(el.querySelectorAll('[contenteditable="false"]')).filter((n) => {
      if (n.querySelector('img')) return false; /* counted via imgs */
      if (titleEl && titleEl.contains(n)) return false;
      const parentAtomic = n.parentElement && n.parentElement.closest &&
        n.parentElement.closest('[contenteditable="false"]');
      return !parentAtomic; /* topmost atomic blocks only */
    }).length;
    return { text, chars: text.replace(/\s+/g, '').length, imgs, atomic,
      empty: !text && imgs === 0 && atomic === 0,
      residual: (text.slice(0, 50) || (imgs ? '[图片×' + imgs + ']' : atomic ? '[嵌入块×' + atomic + ']' : '')) };
  }
  function selectAllBody(el, titleEl) {
    el.focus();
    const sel = window.getSelection();
    if (!sel) return false;
    const range = document.createRange();
    if (titleEl && titleEl !== el && el.contains(titleEl)) {
      /* keep the title: select from after its top-level block to the end */
      let top = titleEl;
      while (top.parentElement && top.parentElement !== el) top = top.parentElement;
      try { range.setStartAfter(top); range.setEnd(el, el.childNodes.length); }
      catch (e) { range.selectNodeContents(el); }
    } else range.selectNodeContents(el);
    sel.removeAllRanges(); sel.addRange(range);
    return true;
  }
  function dispatchKey(el, key, opts) {
    const o = opts || {};
    const code = key === 'Backspace' ? 8 : key === 'Delete' ? 46 : key === 'a' ? 65 : 0;
    ['keydown', 'keyup'].forEach((type) => {
      const ev = new KeyboardEvent(type, { key, code: key === 'a' ? 'KeyA' : key, bubbles: true, cancelable: true,
        ctrlKey: !!o.ctrl, metaKey: !!o.meta });
      try { Object.defineProperty(ev, 'keyCode', { value: code }); Object.defineProperty(ev, 'which', { value: code }); } catch (e) { /* ignore */ }
      el.dispatchEvent(ev);
    });
  }
  function dispatchBeforeInput(el, inputType) {
    let ev;
    try { ev = new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType }); }
    catch (e) { ev = new Event('beforeinput', { bubbles: true, cancelable: true }); }
    el.dispatchEvent(ev);
    return ev.defaultPrevented;
  }
  async function settleState(el, titleEl, beforeKey) {
    /* Poll up to 800ms: if it became empty, keep watching the full window
       for async framework restore; if nothing changed by 350ms, move on. */
    const t0 = Date.now();
    let st = cleanBodyState(el, titleEl);
    let sawEmpty = st.empty;
    while (Date.now() - t0 < 800) {
      await sleep(120);
      st = cleanBodyState(el, titleEl);
      if (st.empty) sawEmpty = true;
      const key = st.chars + '/' + st.imgs + '/' + st.atomic;
      if (!sawEmpty && key === beforeKey && Date.now() - t0 >= 350) break;
    }
    return cleanBodyState(el, titleEl);
  }
  async function clearBody(el, titleEl) {
    const before = cleanBodyState(el, titleEl);
    mfLog('INFO', 'editor.clear', 'start beforeChars=' + before.chars + ' beforeImgs=' + before.imgs +
      ' beforeAtomic=' + before.atomic + ' titleChars=' + (titleEl ? bodyText(titleEl).trim().length : 0) +
      (before.residual ? ' residual="' + before.residual + '"' : ''));
    if (before.empty) {
      mfLog('INFO', 'editor.clear', 'verifiedEmpty=true strategy=already-empty');
      return { ok: true, before, after: before, strategy: 'already-empty', attempts: [] };
    }
    const strategies = [
      ['selection-keys', async () => {
        selectAllBody(el, titleEl);
        dispatchKey(el, 'a', { ctrl: true }); dispatchKey(el, 'a', { meta: true });
        selectAllBody(el, titleEl);
        dispatchBeforeInput(el, 'deleteContentBackward');
        dispatchKey(el, 'Backspace'); dispatchKey(el, 'Delete');
      }],
      ['exec-delete', async () => {
        selectAllBody(el, titleEl);
        document.execCommand && document.execCommand('delete');
      }],
      ['beforeinput-cut', async () => {
        selectAllBody(el, titleEl);
        dispatchBeforeInput(el, 'deleteByCut');
        dispatchBeforeInput(el, 'deleteContentBackward');
        dispatchBeforeInput(el, 'deleteContentForward');
      }],
      ['image-blocks', async () => {
        for (let i = 0; i < 30; i++) {
          const img = Array.from(el.querySelectorAll('img')).find((n) =>
            !(titleEl && titleEl.contains(n)) && !isCoverish(n));
          if (!img) break;
          const block = (img.closest && img.closest('[contenteditable="false"],figure,[data-block="true"]')) || img;
          const delBtn = block.querySelector && Array.from(block.querySelectorAll('button,[role="button"]')).find((b) =>
            /delete|remove|删除|移除|删掉/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')) ||
            /^[×✕✖]$/.test((b.innerText || '').trim()));
          const countBefore = el.querySelectorAll('img').length;
          if (delBtn) delBtn.click();
          else {
            el.focus();
            const sel = window.getSelection(); const range = document.createRange();
            range.selectNode(block); sel.removeAllRanges(); sel.addRange(range);
            dispatchKey(el, 'Delete');
            dispatchBeforeInput(el, 'deleteContentBackward');
            document.execCommand && document.execCommand('delete');
          }
          await sleep(220);
          if (el.querySelectorAll('img').length >= countBefore && i >= 1) break; /* not progressing */
        }
        /* text may remain after blocks are gone */
        selectAllBody(el, titleEl);
        document.execCommand && document.execCommand('delete');
      }],
      ['framework-delete', async () => {
        /* No private Lexical internals (root.clear): touching editor state
           behind React's back can crash the page into a refresh error. */
        selectAllBody(el, titleEl);
        dispatchBeforeInput(el, 'deleteContentBackward');
        dispatchKey(el, 'Backspace');
        el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
      }],
      ['replace-empty', async () => {
        selectAllBody(el, titleEl);
        if (!(document.execCommand && document.execCommand('insertHTML', false, '<p><br></p>'))) {
          selectAllBody(el, titleEl);
          dispatchBeforeInput(el, 'deleteContentBackward');
        }
      }],
    ];
    const attempts = [];
    for (const [name, fn] of strategies) {
      const pre = cleanBodyState(el, titleEl);
      if (pre.empty) break;
      try { await fn(); } catch (e) { mfLog('WARN', 'editor.clear.strategy', name + ' threw ' + (e && e.message || e)); }
      const st = await settleState(el, titleEl, pre.chars + '/' + pre.imgs + '/' + pre.atomic);
      attempts.push({ name, chars: st.chars, imgs: st.imgs, atomic: st.atomic, residual: st.residual });
      mfLog(st.empty ? 'INFO' : 'DEBUG', 'editor.clear.strategy', name + ' -> chars=' + st.chars +
        ' imgs=' + st.imgs + ' atomic=' + st.atomic + (st.residual ? ' residual="' + st.residual + '"' : ''));
      if (st.empty) {
        mfLog('INFO', 'editor.clear', 'verifiedEmpty=true strategy=' + name +
          ' beforeChars=' + before.chars + ' beforeImgs=' + before.imgs);
        return { ok: true, before, after: st, strategy: name, attempts };
      }
    }
    const after = cleanBodyState(el, titleEl);
    mfLog('ERROR', 'editor.clear', 'verifiedEmpty=false beforeChars=' + before.chars + ' beforeImgs=' + before.imgs +
      ' afterChars=' + after.chars + ' afterImgs=' + after.imgs + ' afterAtomic=' + after.atomic +
      ' residual="' + after.residual + '" strategies=' + attempts.map((a) => a.name).join(','));
    return { ok: false, before, after, strategy: '', attempts };
  }
  const isCoverish = (el) => /cover|banner|header image|封面|横幅/.test(kw(el));
  /* Cover inputs must never receive body images: assigning the first
     image to the cover input pops "Crop media", sets the cover, and the
     body check then falls through to another channel and uploads the
     same file again into the body (user saw 2 copies of the cover).
     Cover is manual-only; body images go to body inputs only. */
  function ancestorKw(el, levels) {
    let out = '', n = el;
    for (let i = 0; i < (levels || 5) && n; i++) { out += ' ' + kw(n); n = n.parentElement; }
    return out;
  }
  const isCoverContext = (el) => /cover|banner|header image|封面|横幅/.test(ancestorKw(el, 5));
  function findFileInputs() {
    /* Real X editor (user HTML 2026-12-28): THREE file inputs —
       cover (accept jpeg/png/webp, sr-only, aria-hidden, above title),
       and TWO identical body-media inputs (accept .../gif,video/mp4,
       class hidden, multiple) side by side at page end, the first in
       the Insert(+) button container. Assign to exactly ONE: the first
       body input. Cover input must never receive body images. */
    const all = deepAll('input[type="file"]').filter((el) => {
      const accept = (el.getAttribute('accept') || '').toLowerCase();
      if (accept && !accept.includes('image')) return false;
      if (isCoverContext(el)) return false;
      if (el.getAttribute('aria-hidden') === 'true' || /sr-only/.test(el.className || '')) return false;
      return true;
    });
    const body = all.filter((el) => /gif|mp4|video/.test((el.getAttribute('accept') || '').toLowerCase()));
    return body.length ? body : all;
  }
  function findUploadButtons() {
    return deepAll('button,[role="button"]').filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 18 || r.height < 18 || getComputedStyle(el).display === 'none' || isCoverish(el)) return false;
      const k = kw(el) + ' ' + (el.getAttribute('title') || '').toLowerCase();
      return /upload|insert image|add image|add photo|add media|image|photo|media|插入图片|上传图片|添加图片|图片/.test(k) &&
        !/publish|post|发布|發佈/.test(k);
    });
  }
  /* --- Duplicate-insertion guard -------------------------------------------
     Real-world failure (user screenshot): the same image landed twice.
     Cause: a channel actually inserted the image, but success detection
     missed it (progress bar still up / image mounted outside bodyEl), so
     the next channel — and then the auto-retry — inserted it again.
     Fix: snapshot every <img> element before touching anything; a NEW img
     element anywhere in the document = landed, whatever the channel
     returned. Never try another channel / retry while a new image exists
     or an upload progress indicator is still active. */
  function snapshotImages(el) {
    return {
      els: new Set(deepAll('img')),
      bodyCount: el ? el.querySelectorAll('img').length : 0,
      at: Date.now(),
    };
  }
  function newImagesSince(snap, el) {
    /* A new <img> only counts as landed in the BODY: crop-dialog preview
       images and cover/banner images do not. Counting the crop preview
       declared success before Save; counting the cover let a cover
       upload pass as a body image and the next channel re-uploaded. */
    return deepAll('img').filter((img) => {
      if (snap.els.has(img)) return false;
      if (img.closest && img.closest('[role="dialog"],[aria-modal="true"]')) return false;
      if (isCoverContext(img)) return false;
      if (el && el.contains(img)) return true;
      const r = img.getBoundingClientRect();
      return r.width >= 60 && r.height >= 40; /* mounted just outside body root */
    });
  }
  const uploadInProgress = () => !!document.querySelector('[role="progressbar"],[aria-busy="true"]');
  /* X pops a crop / media-edit dialog after each image upload. User decision:
     do NOT auto-confirm — pause the queue, show 等待你确认裁剪, and only
     continue after the user confirms and the dialog disappears. Waiting
     must never time out into a retry (that re-inserts the same image):
     cap is 5 minutes, and expiry stops without re-uploading. */
  function mediaDialog() {
    const dialogs = deepAll('[role="dialog"],[aria-modal="true"],[data-testid*="crop" i],[data-testid*="media" i]').filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 120 && r.height > 80 && getComputedStyle(el).display !== 'none';
    });
    return dialogs.find((el) => /crop|裁剪|裁切|edit (photo|image|media)|media|apply|done|save|完成|保存|套用|確定|确定/i.test(el.innerText || '')) || null;
  }
  /* Poll for a new image. Progress bar = upload running: keep waiting.
     Crop/media dialog = waiting for the USER: pause up to 5 min, emit
     waiting-confirm progress, never retry while it is up. */
  async function waitImageLanded(el, snap, ms, info) {
    const hardCap = Date.now() + Math.max(ms, 15000);
    let deadline = Date.now() + ms;
    let progressSeen = false, progressGoneAt = 0, dialogSince = 0, lastEmit = 0;
    for (;;) {
      const now = Date.now();
      const rlWait = rateLimitSignal();
      if (rlWait) { const err = new Error('检测到 X 限流/验证提示，已停止队列（不自动重试）：' + rlWait); err.code = 'rate-limited'; throw err; }
      const dlg = mediaDialog();
      if (dlg) {
        snap._dialogSeen = true;
        if (!dialogSince) { dialogSince = now; snap._cropAt = snap._cropAt || now;
          mfLog('INFO', 'image.crop-shown', 'name=' + ((info && info.name) || '-') + ' at=+' + ((now - snap.at) / 1000).toFixed(2) + 's（等用户 Save，不重试）'); }
        if (info && now - lastEmit > 900) {
          lastEmit = now;
          emitProgress({ ...info, status: 'waiting-confirm', waitedSec: Math.round((now - dialogSince) / 1000) });
        }
        if (now - dialogSince > 5 * 60 * 1000) {
          const err = new Error('等待你确认裁剪超过5分钟，已停止队列且未重试（防重复插入）。确认或关闭裁剪框后，用报告逐张重新上传。');
          err.code = 'waiting-confirm-timeout'; throw err;
        }
        await sleep(300);
        continue; /* dialog up: image not final yet, do not judge, do not retry */
      }
      if (dialogSince) { /* user confirmed, dialog gone: give editor a moment to mount image */
        dialogSince = 0; snap._cropGoneAt = now;
        mfLog('INFO', 'image.crop-gone', 'name=' + ((info && info.name) || '-') + ' at=+' + ((now - snap.at) / 1000).toFixed(2) + 's');
        deadline = Math.max(deadline, now + 4000);
      }
      if (newImagesSince(snap, el).length) { snap._landedAt = snap._landedAt || now; return true; }
      if (uploadInProgress()) { progressSeen = true; progressGoneAt = 0; deadline = Math.max(deadline, now + 2500); }
      else if (progressSeen && !progressGoneAt) progressGoneAt = now;
      if (stopRequested()) throw stoppedError();
      if (now >= deadline || now >= hardCap) break;
      if (progressSeen && progressGoneAt && now - progressGoneAt > 1200) break;
      await sleep(200);
    }
    return newImagesSince(snap, el).length > 0;
  }
  function assignFile(input, file, seg) {
    /* Evidence counter: every assign is logged with a call-site marker.
       If a real import ever shows assignCount>1 for one image, the log
       proves OUR code re-assigned; assignCount=1 with delta=2 proves
       the editor itself inserted twice from one change event. */
    window.__md2xAssignTotal = (window.__md2xAssignTotal || 0) + 1;
    if (seg) seg._assignCount = (seg._assignCount || 0) + 1;
    const marker = (new Error().stack || '').split('\n')[2] || '';
    mfLog('INFO', 'image.assign', 'name=' + file.name + ' assignCount=' + (seg ? seg._assignCount : '-') +
      ' assignTotal=' + window.__md2xAssignTotal + ' input=' + JSON.stringify(describe(input)).slice(0, 120) +
      ' via=' + marker.trim().slice(0, 80));
    const dt = new DataTransfer(); dt.items.add(file);
    try { input.value = ''; } catch (e) { /* some inputs reject reset */ }
    try { input.files = dt.files; } catch (e) { return false; }
    /* ONLY 'change': dispatching input+change double-fires upload
       handlers that listen to both, uploading the same file twice
       (two Crop media dialogs for one image). */
    input.dispatchEvent(new Event('change', { bubbles: true }));
    /* X may clear input.files inside its change handler; assignment already
       succeeded, so cleared files != rejection (treating it as failure
       caused a retry = duplicate upload). */
    return true;
  }
  /* Click upload icon without letting the site open the OS file picker:
     temporarily no-op file-input click(), then grab the input it reveals. */
  async function clickUploadIcon() {
    const btn = findUploadButtons()[0];
    if (!btn) return null;
    const origClick = HTMLInputElement.prototype.click;
    let shielded = 0;
    const shield = (ev) => {
      if (ev.target && ev.target.tagName === 'INPUT' && ev.target.type === 'file') {
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); shielded++;
      }
    };
    document.addEventListener('click', shield, true);
    HTMLInputElement.prototype.click = function () { if (this.type !== 'file') return origClick.call(this); shielded++; };
    try { btn.click(); await sleep(600); }
    catch (e) { mfLog('WARN', 'upload-icon.click-failed', 'err=' + (e && e.message || e)); }
    finally {
      HTMLInputElement.prototype.click = origClick;
      document.removeEventListener('click', shield, true);
    }
    window.__md2xShieldedPickers = (window.__md2xShieldedPickers || 0) + shielded;
    const inputs = findFileInputs();
    return inputs.length ? inputs[0] : null;
  }
  const captionText = (seg) => {
    const alt = String(seg.alt || seg.caption || '').trim();
    if (!alt) return '';
    if (alt === seg.name || /\.(png|jpe?g|gif|webp)$/i.test(alt)) return '';
    return alt;
  };
  const countOccurrences = (text, needle) => needle ? text.split(needle).length - 1 : 0;
  async function writeCaption(el, seg, payload, capBefore) {
    const cap = captionText(seg);
    if (!cap || payload.captionOn === false) return cap ? '说明未写（开关关）' : '';
    if (seg._captionDone) return '说明已写入（未重复写）：' + cap;
    if (capBefore != null && countOccurrences(bodyText(el), cap) > capBefore) {
      seg._captionDone = true;
      return '说明已在正文（未重复写）：' + cap;
    }
    /* Real X media block has a caption field (aria-label "Provide a
       caption (optional)") inside the figure — write there instead of
       body text, which glued captions into paragraphs （封面粘连）. */
    const lastImg = Array.from(el.querySelectorAll('img')).pop();
    const capInput = Array.from(el.querySelectorAll('input,textarea,[contenteditable="true"]'))
      .filter((n) => /caption/i.test(n.getAttribute('aria-label') || '') && !(n.value || n.innerText || '').trim())
      /* only a caption field at/after the newest image: an empty caption
         left by a previous image must not receive this image's caption */
      .filter((n) => !lastImg || (lastImg.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING))
      .pop();
    if (capInput) {
      capInput.focus();
      if ('value' in capInput) {
        const proto = capInput.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(capInput, cap);
        capInput.dispatchEvent(new Event('input', { bubbles: true }));
        capInput.dispatchEvent(new Event('change', { bubbles: true }));
      } else document.execCommand && document.execCommand('insertText', false, cap);
      await sleep(120);
      if ((capInput.value || capInput.innerText || '').includes(cap)) {
        seg._captionDone = true;
        return '说明已写入图片 caption：' + cap;
      }
    }
    placeCaret(el, 'append');
    /* caption must be its own paragraph: blank line before and after,
       otherwise it glues to the next heading (农民门锁上了 bug) */
    const tail = bodyText(el);
    const lead = tail && !/\n\s*\n\s*$/.test(tail) ? '\n\n' : '';
    document.execCommand && document.execCommand('insertText', false, lead + cap + '\n\n');
    await sleep(80);
    const ok = countOccurrences(bodyText(el), cap) > (capBefore || 0);
    if (ok) seg._captionDone = true;
    return ok ? '说明已写入：' + cap : '说明写入未确认：' + cap;
  }
  let progressPercent = 0;
  function emitProgress(info) {
    /* Overall percent for the panel bar: explicit percent wins, image
       events inherit the current segment percent. Monotonic within an
       import so the bar never jumps backwards; done=100 resets next run. */
    if (info.percent != null) progressPercent = Math.max(progressPercent, Math.min(100, info.percent));
    info = { ...info, percent: Math.round(progressPercent) };
    try { window.postMessage({ source: 'md2x-articles-progress', info }, '*'); } catch (e) { /* ignore */ }
    if (!logCtx) return;
    if (info.status === 'waiting-confirm' && (info.waitedSec === 0 || info.waitedSec % 10 === 0)) {
      mfLog('WARN', 'image.wait-confirm', 'img=' + info.index + '/' + info.total + ' name=' + info.name + ' waited=' + info.waitedSec + 's（等用户确认裁剪，不重试）');
    } else if (info.status === 'retrying') {
      mfLog('WARN', 'image.retry', 'img=' + info.index + '/' + info.total + ' name=' + info.name + ' attempt=' + info.attempt + (info.error ? ' err=' + info.error : ''));
    } else if (info.status === 'failed') {
      mfLog('ERROR', 'image.failed', 'img=' + info.index + '/' + info.total + ' name=' + info.name + (info.error ? ' err=' + info.error : ''));
    }
  }
  /* Strictly serial upload queue with randomized pacing (user requirement:
     no parallel uploads, control frequency, random interval).
     Interval between images: uniform random in [min,max] from settings
     (default 1-3s): min + random * (max-min), every sub-range equally
     likely (user explicitly wants long waits not suppressed).
     Retry waits grow: attempt1 rand(2-3.5s),
     attempt2 rand(4-7s). No Promise.all anywhere in the image path;
     channels for one image also run serially, next channel only after
     the previous is confirmed not landed. */
  const randBetween = (min, max) => min + Math.random() * Math.max(0, max - min);
  const stopRequested = () => !!window.__md2xStopRequested;
  function stoppedError() { const e = new Error('用户已停止导入'); e.code = 'stopped'; return e; }
  window.__md2xPacing = { randBetween }; /* test hook: distribution sampling */
  function intervalRange(payload) {
    let min = Number(payload && payload.uploadIntervalMinMs);
    let max = Number(payload && payload.uploadIntervalMaxMs);
    if (!isFinite(min)) min = 1000;
    if (!isFinite(max)) max = 6000; /* user: image interval 1-6s uniform random */
    if (!(payload && payload.allowFastPacing)) min = Math.max(min, 1000); /* user rule: at least 1s between uploads */
    if (max < min) max = min;
    return { min, max };
  }
  async function paceWait(payload, info) {
    const { min, max } = intervalRange(payload);
    const waitMs = Math.round(randBetween(min, max));
    const endsAt = Date.now() + waitMs;
    for (;;) {
      const remain = endsAt - Date.now();
      if (remain <= 0) break;
      emitProgress({ ...info, status: 'waiting', waitMs, waitSec: +(waitMs / 1000).toFixed(1), remainSec: +(remain / 1000).toFixed(1) });
      await sleep(Math.min(250, remain));
    }
    return waitMs;
  }
  function removePlaceholder(el, seg) {
    /* NEVER mutate text nodes directly (nodeValue=): Lexical owns the DOM,
       raw mutation desyncs its state and can crash X React -> "refresh"
       error page. Delete via selection + editor delete command instead. */
    const names = [seg.alt, seg.name, seg.src].filter(Boolean);
    let removed = 0;
    for (const n of names) {
      const needle = '[图片: ' + n + ']';
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const at = node.nodeValue.indexOf(needle);
        if (at < 0) continue;
        try {
          el.focus();
          const sel = window.getSelection(); const range = document.createRange();
          range.setStart(node, at); range.setEnd(node, at + needle.length);
          sel.removeAllRanges(); sel.addRange(range);
          dispatchBeforeInput(el, 'deleteContentBackward');
          if (document.execCommand) document.execCommand('delete');
          removed++;
        } catch (e) { mfLog('WARN', 'placeholder.remove-failed', 'err=' + (e && e.message || e)); }
        break;
      }
    }
    return removed;
  }
  const imgKey = (seg) => (seg.name || seg.src || seg.alt || '').toLowerCase();
  async function finishImage(el, seg, payload, snap, capBefore, channel, note) {
    if (!seg._landed && payload && payload._imgDone) {
      if (payload._imgDoneKeys) payload._imgDoneKeys.add(imgKey(seg) + '#' + (seg._segIndex != null ? seg._segIndex : seg._imgIndex));
      const k = imgKey(seg);
      payload._imgDone[k] = (payload._imgDone[k] || 0) + 1;
      mfLog('INFO', 'image.success', 'name=' + (seg.name || seg.alt || seg.src) + ' channel=' + channel +
        ' successCount=' + payload._imgDone[k] + '/' + ((payload._imgAllowed || {})[k] || 1));
    }
    seg._landed = true;
    removePlaceholder(el, seg);
    /* Stable wait: crop gone + image mounted is not enough — X renders
       asynchronously and a second copy can mount late. Wait, recount,
       and if the editor inserted extras from our single assign, delete
       the extras so each Markdown image appears exactly once. */
    await sleep(900);
    let freshImgs = newImagesSince(snap, el);
    let removedExtras = 0;
    if (freshImgs.length > 1) {
      mfLog('WARN', 'image.extra-detected', 'name=' + (seg.name || seg.alt || seg.src) +
        ' assignCount=' + (seg._assignCount || 0) + ' delta=' + freshImgs.length + '（单次 assign 落入多张，删除多余）');
      for (const extra of freshImgs.slice(1)) {
        const block = (extra.closest && extra.closest('[contenteditable="false"],figure,[data-block="true"]')) || extra;
        const delBtn = block.querySelector && Array.from(block.querySelectorAll('button,[role="button"]'))
          .find((b) => /remove|delete|删除|移除|×|✕/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.innerText || '')));
        if (delBtn) delBtn.click();
        else {
          /* Never block.remove(): raw DOM removal desyncs Lexical state
             and the block can resurrect. Select + editor delete instead. */
          el.focus();
          const sel = window.getSelection(); const range = document.createRange();
          range.selectNode(block); sel.removeAllRanges(); sel.addRange(range);
          dispatchKey(el, 'Delete');
          dispatchBeforeInput(el, 'deleteContentBackward');
          document.execCommand && document.execCommand('delete');
        }
        removedExtras++;
        await sleep(250);
      }
      await sleep(500);
      freshImgs = newImagesSince(snap, el);
    }
    const fresh = freshImgs.length;
    mfLog('INFO', 'image.landed', 'name=' + (seg.name || seg.alt || seg.src) + ' channel=' + channel +
      ' assignCount=' + (seg._assignCount || 0) + ' delta=' + fresh + ' removedExtras=' + removedExtras +
      ' cropAt=' + (snap._cropAt ? '+' + ((snap._cropAt - snap.at) / 1000).toFixed(2) + 's' : 'none') +
      ' cropGoneAt=' + (snap._cropGoneAt ? '+' + ((snap._cropGoneAt - snap.at) / 1000).toFixed(2) + 's' : 'none') +
      ' landedAt=' + (snap._landedAt ? '+' + ((snap._landedAt - snap.at) / 1000).toFixed(2) + 's' : 'none'));
    const cap = await writeCaption(el, seg, payload || {}, capBefore);
    const name = seg.name || seg.alt || seg.src;
    return { status: 'success', detail: '图片已导入（通道：' + channel + (note ? '，' + note : '') + '）：' + name +
      (removedExtras ? '；编辑器单次上传落入多张，已自动删除多余 ' + removedExtras + ' 张' : '') +
      (fresh > 1 ? '；仍检测到 ' + fresh + ' 张新图，请删多余' : '') + (cap ? '；' + cap : '') };
  }
  async function writeImageSegment(el, seg, payload) {
    const total = payload.imageTotal || 1;
    const index = (seg._imgIndex || 0) + 1;
    const name = seg.name || seg.alt || seg.src;
    /* Snapshot BEFORE the first attempt: every retry checks against this. */
    const snap = snapshotImages(el);
    const capBefore = countOccurrences(bodyText(el), captionText(seg));
    if (seg._landed) {
      emitProgress({ index, total, name, status: 'success', attempt: 0 });
      return { status: 'success', detail: '图片此前已导入，未重复插入：' + name };
    }
    if (payload._imgDoneKeys && payload._imgDoneKeys.has(imgKey(seg) + '#' + (seg._segIndex != null ? seg._segIndex : seg._imgIndex))) {
      mfLog('WARN', 'image.idempotent-skip', 'name=' + name + ' seg=' + seg._segIndex + ' 已成功，未重复插入');
      emitProgress({ index, total, name, status: 'success', attempt: 0 });
      return { status: 'success', detail: '图片段已成功过（幂等键 ' + name + '#' + seg._segIndex + '），未重复插入' };
    }
    /* Same filename may only succeed as many times as it appears in the
       Markdown (usually once). Extra successes = duplicate upload bug. */
    if (payload._imgDone && payload._imgAllowed) {
      const k = imgKey(seg);
      if ((payload._imgDone[k] || 0) >= (payload._imgAllowed[k] || 1)) {
        mfLog('WARN', 'image.dedup-skip', 'name=' + name + ' already succeeded ' +
          payload._imgDone[k] + '/' + (payload._imgAllowed[k] || 1) + '，未重复上传');
        emitProgress({ index, total, name, status: 'success', attempt: 0 });
        return { status: 'success', detail: '同名图片本次导入已成功 ' + payload._imgDone[k] +
          ' 次（Markdown 中出现 ' + (payload._imgAllowed[k] || 1) + ' 次），未重复上传：' + name };
      }
    }
    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      /* Landed during a previous attempt that reported failure? Stop here. */
      if (newImagesSince(snap, el).length) {
        emitProgress({ index, total, name, status: 'success', attempt });
        return finishImage(el, seg, payload, snap, capBefore, '已确认落入', '上次尝试其实已成功，未重复上传');
      }
      seg._attemptNo = attempt;
      emitProgress({ index, total, name, status: attempt === 1 ? 'uploading' : 'retrying', attempt });
      try {
        const r = await attemptImage(el, seg, payload, snap, capBefore);
        emitProgress({ index, total, name, status: 'success', attempt });
        return r;
      } catch (e) {
        lastErr = e;
        if (e.code === 'stopped' || e.code === 'waiting-confirm-timeout' || e.code === 'dialog-seen-no-retry' || e.code === 'rate-limited' || /上传进行中但未确认/.test(e.message)) {
          /* Never retry here: the image may land once user confirms.
             Retrying is exactly what inserted duplicates. */
          emitProgress({ index, total, name, status: 'failed', attempt, error: e.message });
          return { status: 'failed', detail: '图片已暂停（未重试，防重复插入）：' + name + '（' + e.message + '）' };
        }
        /* Channel said failure but the image may have landed anyway. */
        if (await waitImageLanded(el, snap, 2500, { index, total, name })) {
          emitProgress({ index, total, name, status: 'success', attempt });
          return finishImage(el, seg, payload, snap, capBefore, '已确认落入', '通道返回失败但图片已在编辑器，未重复上传');
        }
        emitProgress({ index, total, name, status: attempt < 3 ? 'retrying' : 'failed', attempt, error: e.message });
        if (attempt < 3) {
          const waitMs = Math.round(randBetween(attempt * 2000, attempt * 2000 + 1500 * attempt));
          emitProgress({ index, total, name, status: 'waiting', attempt, waitMs, waitSec: +(waitMs / 1000).toFixed(1) });
          await sleep(waitMs);
        }
      }
    }
    if (newImagesSince(snap, el).length) {
      return finishImage(el, seg, payload, snap, capBefore, '已确认落入', '未重复上传');
    }
    const ph = '[图片: ' + (seg.alt || seg.name || seg.src) + ']';
    placeCaret(el, 'append');
    document.execCommand && document.execCommand('insertText', false, '\n\n' + ph + '\n\n');
    return { status: 'failed', detail: '图片失败（已自动重试2次）：' + name + '（' + lastErr.message + '），已留占位，可在报告里点「重新上传」单独重试' };
  }

  async function makeImageFile(seg) {
    if (seg.unresolved) throw new Error('本地文件未匹配到（请连接图片文件夹或拖入图片文件）');
    const src = seg.dataUrl || seg.src;
    if (/^https?:\/\//i.test(src)) {
      let host = '';
      try { host = new URL(src).hostname.toLowerCase(); } catch (e) { throw new Error('图片 URL 不合法'); }
      if (host === 'localhost' || host.endsWith('.local') ||
          /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host) ||
          /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host === '::1') {
        throw new Error('远程图片指向本机/内网地址，已拒绝下载：' + host);
      }
    }
    const res = await fetch(src, { credentials: 'omit' });
    if (!res.ok) throw new Error('fetch ' + res.status);
    const blob = await res.blob();
    if (!/^image\//.test(blob.type)) throw new Error('not image: ' + blob.type);
    const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('svg+xml', 'svg');
    return new File([blob], seg.name || ('md2x-image.' + ext), { type: blob.type });
  }
  /* --- Cover auto-set -------------------------------------------------------
     Default on: Markdown first image (or frontmatter cover) uploads to the
     X cover entry, crop dialog waits for the user like body images.
     Same file as body first image: panel removes it from body segments
     (setting can keep it), so it uploads once total. Failure is reported
     honestly and the image falls back into the body so it is not lost. */
  function findCoverInputs() {
    /* Precise (real HTML): cover input is sr-only + aria-hidden,
       accept jpeg/png/webp only (no gif/mp4), above the title next
       to the cover figure's Remove button. */
    const titleNode = document.querySelector('[data-article-part="title"]');
    return deepAll('input[type="file"]').filter((el) => {
      const accept = (el.getAttribute('accept') || '').toLowerCase();
      if (!((el.getAttribute('aria-hidden') === 'true' || /sr-only/.test(el.className || '')) &&
        accept.includes('jpeg') && !/gif|mp4|video/.test(accept))) return false;
      /* cover input sits above the title; an sr-only input elsewhere
         (avatar etc.) must not receive the cover */
      return !titleNode || (el.compareDocumentPosition(titleNode) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
  }
  function findCoverButtons() {
    return deepAll('button,[role="button"]').filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 18 || r.height < 18 || getComputedStyle(el).display === 'none') return false;
      const k = kw(el) + ' ' + (el.getAttribute('title') || '').toLowerCase() + ' ' + (el.innerText || '').toLowerCase();
      return /cover|banner|封面|横幅/.test(k) && !/publish|post|发布|發佈|remove|delete|删除|移除/.test(k);
    });
  }
  /* Cover landed = a NEW img outside the body and outside any dialog
     (real cover figure above title has no 'cover' keyword in class/aria,
     so keyword matching missed it). */
  const coverImgSrcs = () => new Set(deepAll('img').filter((img) =>
    !(img.closest && img.closest('[role="dialog"],[aria-modal="true"]')) &&
    !(img.closest && img.closest('[data-article-part="body"]')))
    .map((img) => img.currentSrc || img.src));
  async function waitCoverLanded(beforeSrcs, info) {
    let deadline = Date.now() + 6000;
    let dialogSince = 0, lastEmit = 0, dialogSeen = false;
    for (;;) {
      const now = Date.now();
      const rlCover = rateLimitSignal();
      if (rlCover) { const err = new Error('检测到 X 限流/验证提示，已停止（不自动重试）：' + rlCover); err.code = 'rate-limited'; throw err; }
      const dlg = mediaDialog();
      if (dlg) {
        dialogSeen = true;
        if (!dialogSince) dialogSince = now;
        if (info && now - lastEmit > 900) {
          lastEmit = now;
          emitProgress({ ...info, status: 'waiting-confirm', waitedSec: Math.round((now - dialogSince) / 1000) });
        }
        if (now - dialogSince > 5 * 60 * 1000) {
          const err = new Error('等待你确认封面裁剪超过5分钟，已停止且未重试。');
          err.code = 'waiting-confirm-timeout'; throw err;
        }
        await sleep(300);
        continue; /* crop up: wait for user, never retry */
      }
      if (dialogSince) { dialogSince = 0; deadline = Math.max(deadline, now + 4000); }
      const landed = Array.from(coverImgSrcs()).some((src) => src && !beforeSrcs.has(src));
      if (landed) return { landed: true, dialogSeen };
      if (uploadInProgress()) deadline = Math.max(deadline, now + 2500);
      if (now >= deadline) break;
      await sleep(200);
    }
    return { landed: Array.from(coverImgSrcs()).some((src) => src && !beforeSrcs.has(src)), dialogSeen };
  }
  async function clickCoverButton() {
    const btn = findCoverButtons()[0];
    if (!btn) return null;
    const origClick = HTMLInputElement.prototype.click;
    let shielded = 0;
    const shield = (ev) => {
      if (ev.target && ev.target.tagName === 'INPUT' && ev.target.type === 'file') {
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); shielded++;
      }
    };
    document.addEventListener('click', shield, true);
    HTMLInputElement.prototype.click = function () { if (this.type !== 'file') return origClick.call(this); shielded++; };
    try { btn.click(); await sleep(600); }
    catch (e) { mfLog('WARN', 'upload-icon.click-failed', 'err=' + (e && e.message || e)); }
    finally {
      HTMLInputElement.prototype.click = origClick;
      document.removeEventListener('click', shield, true);
    }
    window.__md2xShieldedPickers = (window.__md2xShieldedPickers || 0) + shielded;
    const inputs = findCoverInputs();
    return inputs.length ? inputs[inputs.length - 1] : null;
  }
  async function uploadCover(seg, payload) {
    const name = seg.name || seg.alt || seg.src;
    const info = { index: 0, total: payload.imageTotal || 0, phase: '上传封面', name };
    emitProgress({ ...info, status: 'uploading', attempt: 1 });
    const file = await makeImageFile(seg);
    const beforeSrcs = coverImgSrcs();
    const channels = [];
    const inputs = findCoverInputs();
    if (inputs.length) channels.push(['cover-input', inputs[inputs.length - 1]]);
    for (const [channel, input] of channels) {
      mfLog('INFO', 'image.attempt', 'name=' + name + ' channel=' + channel + ' attempt=1');
      if (!assignFile(input, file)) continue;
      const r = await waitCoverLanded(beforeSrcs, info);
      if (r.landed) {
        if (payload._imgDone) {
          const k = imgKey(seg);
          payload._imgDone[k] = (payload._imgDone[k] || 0) + 1;
          mfLog('INFO', 'image.success', 'name=' + name + ' channel=' + channel +
            ' successCount=' + payload._imgDone[k] + '/' + ((payload._imgAllowed || {})[k] || 1));
        }
        emitProgress({ ...info, status: 'success', attempt: 1 });
        return { status: 'success', detail: '封面已设置（通道：' + channel + '）：' + name };
      }
      if (r.dialogSeen) {
        throw new Error('封面裁剪已确认，但未检测到封面图落入（可能 X 已设置但结构未识别）。为防重复上传未重试，请看编辑器封面区确认。');
      }
    }
    /* No cover input yet: click Add cover entry (shield OS picker), then assign. */
    const viaBtn = await clickCoverButton();
    if (viaBtn && !channels.some(([, i]) => i === viaBtn)) {
      mfLog('INFO', 'image.attempt', 'name=' + name + ' channel=cover-button attempt=1');
      if (assignFile(viaBtn, file)) {
        const r = await waitCoverLanded(beforeSrcs, info);
        if (r.landed) {
          if (payload._imgDone) {
            const k = imgKey(seg);
            payload._imgDone[k] = (payload._imgDone[k] || 0) + 1;
            mfLog('INFO', 'image.success', 'name=' + name + ' channel=cover-button' +
              ' successCount=' + payload._imgDone[k] + '/' + ((payload._imgAllowed || {})[k] || 1));
          }
          emitProgress({ ...info, status: 'success', attempt: 1 });
          return { status: 'success', detail: '封面已设置（通道：cover-button）：' + name };
        }
        if (r.dialogSeen) throw new Error('封面裁剪已确认，但未检测到封面图落入。为防重复上传未重试，请看编辑器封面区确认。');
      }
    }
    throw new Error('没找到封面上传入口（Add cover/封面区域/file input 均未定位到），封面未设置');
  }
  async function attemptImage(el, seg, payload, snap, capBefore) {
    const name = seg.name || seg.alt || seg.src;
    seg._progressInfo = { index: (seg._imgIndex || 0) + 1, total: payload.imageTotal || 1, name };
    const file = await makeImageFile(seg);
    placeCaret(el, 'append');
    /* SINGLE channel (v1.0.0): file-input assignment only. The old
       upload-icon and paste fallbacks are removed — stacked channels
       are a duplicate-insertion source and the log could not tell
       which one X acted on. The upload icon is only clicked to REVEAL
       a hidden file input when none exists in the DOM; the file still
       goes through exactly one assignFile + one change event. */
    let inputs = findFileInputs();
    if (!inputs.length) {
      mfLog('INFO', 'image.reveal-input', 'name=' + name + ' 无现成 file input，点击上传 icon 仅为露出 input（不叠加通道）');
      const revealed = await clickUploadIcon();
      if (revealed) inputs = [revealed];
    }
    if (!inputs.length) throw new Error('没找到图片 file input（上传 icon 也未露出），未尝试其他通道');
    const input = inputs[0]; /* first body input only — never assign to both identical inputs */
    mfLog('INFO', 'image.attempt', 'name=' + name + ' channel=file-input attempt=' + (seg._attemptNo || 1) +
      ' inputsInDom=' + inputs.length);
    if (!assignFile(input, file, seg)) throw new Error('file input 赋值被拒绝');
    if (await waitImageLanded(el, snap, 8000, seg._progressInfo)) {
      return finishImage(el, seg, payload, snap, capBefore, 'file-input');
    }
    if (snap._dialogSeen) {
      const err = new Error('裁剪框已出现并确认，但正文未检测到这张图。为防同一张图传两次，未重试；请检查正文后用报告逐张重新上传。');
      err.code = 'dialog-seen-no-retry'; throw err;
    }
    if (uploadInProgress()) throw new Error('上传进行中但未确认落入（为防重复，未重试）');
    /* Final recheck after a settle wait before declaring failure:
       async editor rendering must not turn into a retry duplicate. */
    await sleep(3000);
    if (newImagesSince(snap, el).length) {
      snap._landedAt = snap._landedAt || Date.now();
      return finishImage(el, seg, payload, snap, capBefore, 'file-input', '延迟落入，复查确认，未重试');
    }
    if (mediaDialog()) {
      const err = new Error('裁剪框仍在，等你确认后用报告逐张重新上传（未重试，防重复）。');
      err.code = 'dialog-seen-no-retry'; throw err;
    }
    throw new Error('编辑器未接收图片（单通道 file-input，assign 后复查仍无新图）');
  }
  function setTitle(el, title) {
    if (!el || !title) return false;
    el.focus();
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      const proto = el.tagName === 'INPUT' ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      setter.call(el, title);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return el.value === title;
    }
    placeCaret(el, 'overwrite');
    document.execCommand && document.execCommand('insertText', false, title);
    return bodyText(el).trim() === title;
  }

  /* Platform-prompt guard: if X shows rate-limit / captcha / verify UI, stop the
     queue immediately and report. Never bypass captcha, never hammer retry. */
  function rateLimitSignal() {
    const els = deepAll('[role="alert"],[role="dialog"],[data-testid="toast"],[aria-live]');
    const text = els.map((el) => el.innerText || '').join(' ').toLowerCase();
    return /rate limit|too many requests|try again later|temporarily limited|captcha|verify you are human|unusual activity|限流|验证码|驗證碼|稍后再试|稍後再試|操作频繁|操作頻繁/.test(text)
      ? text.slice(0, 160) : '';
  }
  /* X crash page ("Something went wrong / refresh") detection: only
     alert/dialog/toast surfaces, never article text (an article may
     legitimately contain the word refresh). */
  function pageErrorSignal() {
    const els = deepAll('[role="alert"],[role="dialog"],[data-testid="toast"],[aria-live]');
    for (const el of els) {
      const text = (el.innerText || '').trim();
      if (/something went wrong|an error occurred|please refresh|try refreshing|出错了|發生錯誤|请刷新|請刷新|重新加载页面|重新載入/i.test(text)) return text.slice(0, 200);
    }
    const btns = deepAll('button,[role="button"]').filter((b) => /^(refresh|try again|reload|刷新|重试|重試)$/i.test((b.innerText || '').trim()));
    if (btns.length && /something went wrong|出错|錯誤/i.test(document.body ? document.body.innerText.slice(0, 4000) : '')) {
      return '页面出现 Refresh/Try again 按钮（X 错误页）';
    }
    return '';
  }
  async function doImport(payload) {
    const loc = await activateAndRelocate();
    const p = probe();
    const { titleEl, bodyEl } = loc.bodyEl ? loc : locate();
    if (!bodyEl) {
      const code = p.pageKind === 'list' ? 'list-page' : p.pageKind === 'not-articles' ? 'not-articles' : 'body-not-found';
      return { ok: false, code, error: '没找到正文编辑区。' + p.hint, next: p.pageKind === 'edit' ? '把诊断报告回贴（设置→09 高级→复制诊断，复制不了就全选文本框手动复制）' : '按上面提示进编辑页后重试', probe: p, report: [] };
    }
    p.bodyFound = true; p.body = describe(bodyEl); p.hint = '已定位正文编辑区，可以导入';
    if (p.structure && !p.structure.ok && !payload.allowUnknownStructure) {
      return { ok: false, code: 'editor-redesigned',
        error: '编辑器结构与已知版本不符（' + p.structure.issues.join('；') + '），X 可能改版。已停止导入，未上传任何内容。',
        next: '把诊断报告回贴，等插件按新结构更新后再导入。不要反复重试。',
        probe: p, report: [{ kind: 'body', label: '结构预检', status: 'failed',
          detail: '已知结构指纹不匹配：' + JSON.stringify(p.structure) + '。按你的要求：改版就不上传。' }] };
    }
    const report = [];
    progressPercent = 0;
    payload.imageTotal = payload.segments.filter((x) => x.type === 'image').length;
    emitProgress({ percent: 14, phase: '已定位编辑器，准备写入', status: 'working', index: 0, total: payload.imageTotal, name: '' });
    startLog(payload.logLevel || (payload.verboseLog === false ? 'WARN' : 'INFO'));
    mfLog('INFO', 'import.start', 'importId=' + (payload.importId || '-') + ' injector=' + INJECTOR_VERSION + ' reupload=' + !!payload.reupload + ' segments=' + payload.segments.length +
      ' images=' + payload.segments.filter((x) => x.type === 'image').length + ' injector=' + INJECTOR_VERSION + ' path=' + location.pathname);
    /* --- Fixed import flow (user decision 2026-12-28) ---------------------
       No overwrite/append choice, no standalone clear button: importing
       always deletes whatever is in the editor first, verifies empty,
       then writes. The only exception is the internal single-image
       re-upload (payload.reupload), which must not delete the article. */
    const beforeState = cleanBodyState(bodyEl, titleEl);
    const existing = {
      textLen: beforeState.chars,
      imgCount: beforeState.imgs,
      titleText: titleEl ? bodyText(titleEl).trim() : '',
    };
    report.push({ kind: 'body', label: '导入前编辑器已有内容', status: existing.textLen || existing.imgCount ? 'degraded' : 'success',
      detail: '已有 ' + existing.textLen + ' 字、' + existing.imgCount + ' 张图片；' +
        (payload.reupload ? '单图重新上传，不删正文' : '导入时将全部删除、验证为空后再写入') });
    mfLog('INFO', 'editor.snapshot', 'existingChars=' + existing.textLen + ' existingImgs=' + existing.imgCount);
    /* Pre-operation backup (memory only, never persisted/sent): if the
       page crashes mid-import the previous draft text is recoverable
       from window.__md2xBackup in console; log keeps only hash+counts. */
    try {
      window.__md2xBackup = { at: Date.now(), title: existing.titleText, text: bodyText(bodyEl), chars: existing.textLen, imgs: existing.imgCount };
      mfLog('INFO', 'editor.backup', 'chars=' + existing.textLen + ' imgs=' + existing.imgCount + ' hash=' + hashPrefix(window.__md2xBackup.text));
    } catch (e) { mfLog('WARN', 'editor.backup-failed', 'err=' + (e && e.message || e)); }
    const pageErr0 = pageErrorSignal();
    if (pageErr0) {
      mfLog('ERROR', 'page.error', 'text="' + pageErr0 + '"（导入前已是错误页，停止）');
      return { ok: false, code: 'page-error', error: 'X 页面已报错（' + pageErr0 + '），已停止导入，未做任何操作。', next: '按页面提示刷新后新建空白草稿再导入；不要反复重试。', probe: p, report };
    }
    if (!payload.reupload) {
      /* Clear body FIRST (title excluded from verification/selection when
         it lives inside the body root), then set the new title. Clearing
         after setTitle could delete the new title, and a failed clear
         must not leave a changed title behind. */
      emitProgress({ percent: 16, phase: '清空编辑器已有内容', status: 'working', index: 0, total: payload.imageTotal, name: '' });
      const clearRes = await clearBody(bodyEl, titleEl);
      if (!clearRes.ok) {
        const a = clearRes.after;
        report.push({ kind: 'body', label: '导入前清空失败', status: 'failed',
          detail: '已依次尝试 ' + clearRes.attempts.map((x) => x.name).join(' \u2192 ') + '，删除后仍残留 ' +
            a.chars + ' 字、' + a.imgs + ' 张图片' + (a.atomic ? '、' + a.atomic + ' 个嵌入块' : '') +
            (a.residual ? '，残留摘要：「' + a.residual + '」' : '') +
            '。已停止，未写入任何内容（防叠加重复）。' });
        return { ok: false, code: 'clear-failed',
          error: '编辑器已有内容删不干净（残留 ' + a.chars + ' 字、' + a.imgs + ' 图），已停止导入，未写入。',
          next: '请手动点进正文全选删除（Cmd/Ctrl+A 后按 Delete）再重新导入；或新建空白草稿再导入。',
          probe: p, report };
      }
      report.push({ kind: 'body', label: '导入前清空', status: 'success',
        detail: '已有内容已全部删除并验证为空（正文 0 字、0 图，标题/占位符不计；生效策略：' + clearRes.strategy + '），开始写入' });
      if (payload.title) {
        const ok = setTitle(titleEl, payload.title);
        report.push({ kind: 'title', label: '文章标题', status: ok ? 'success' : 'degraded', detail: ok ? '已填入标题：' + payload.title : '没定位到标题框或填入未生效，请手动填：' + payload.title });
      }
    }
    /* Dedup registry: same filename may succeed only as many times as it
       appears (cover counts as one occurrence, body segments the rest). */
    payload._imgAllowed = {}; payload._imgDone = {}; payload._imgDoneKeys = new Set();
    payload.segments.filter((x) => x.type === 'image').forEach((x) => {
      const k = imgKey(x); payload._imgAllowed[k] = (payload._imgAllowed[k] || 0) + 1;
    });
    /* Cover: precise sr-only input locate; not found = skip silently
       (no ERROR), image falls back to body so nothing is lost. */
    emitProgress({ percent: 20, phase: payload.cover && !payload.reupload ? '标题已填入，准备封面' : '标题已填入，准备正文', status: 'working', index: 0, total: payload.imageTotal, name: '' });
    if (payload.cover && !payload.reupload) {
      progressPercent = 22;
      const ck = imgKey(payload.cover);
      payload._imgAllowed[ck] = (payload._imgAllowed[ck] || 0) + 1;
      try {
        const cr = await uploadCover(payload.cover, payload);
        report.push({ kind: 'cover', label: '文章封面', status: cr.status, detail: cr.detail });
      } catch (e) {
        mfLog('WARN', 'cover.skipped', 'name=' + (payload.cover.name || payload.cover.src) + ' err=' + e.message + '（跳过封面，不报错）');
        report.push({ kind: 'cover', label: '文章封面', status: 'degraded',
          detail: '封面未自动设置（' + e.message + '），已跳过不报错；请在 X 里手动上传封面' +
            (payload.coverFallbackToBody ? '；该图已改插正文开头' : '') });
        if (payload.coverFallbackToBody) payload.segments.unshift({ ...payload.cover, _segIndex: -1 });
      }
    }
    placeCaret(bodyEl, 'append');
    /* Self-check baseline: fingerprint counts AFTER clear */
    const baseNorm = normText(bodyText(bodyEl));
    const checkSegs = payload.segments.filter((x) => x.type === 'html').map((seg) => {
      const fps = segFingerprints(seg);
      return { seg, fps, before: fps.map((f) => countNorm(baseNorm, f)) };
    });
    const channels = [];
    const imgSegs = payload.segments.filter((x) => x.type === 'image');
    imgSegs.forEach((x, idx) => { x._imgIndex = idx; x._segIndex = payload.segments.indexOf(x); });
    /* registry built before cover upload; do not reset here */
    payload.imageTotal = imgSegs.length;
    const rl0 = rateLimitSignal();
    if (rl0) return { ok: false, code: 'rate-limited', error: '检测到 X 限流/验证提示，已停止导入（不自动重试）。提示：' + rl0, next: '等一段时间、手动完成验证后再导入；不要连续反复导入。', probe: p, report };
    if (imgSegs.length > 20) report.push({ kind: 'image', label: '图片数量提醒', status: 'degraded', detail: '本篇 ' + imgSegs.length + ' 张图片，数量较多：已串行+随机间隔上传，建议分篇或减少图片降低限流风险。' });
    let imagesDone = 0, consecutiveImgFail = 0, segIndex = 0;
    /* cover upload counts for pacing: first body image also waits 1-6s */
    let lastImgFinishedAt = report.some((x) => x.kind === 'cover' && x.status === 'success') ? Date.now() : 0;
    /* Group consecutive html segments into ONE rich-text paste: Lexical
       merges per-paragraph pastes into the current paragraph (headings
       and paragraph breaks lost, real-HTML evidence). One multi-block
       paste lets its HTML importer keep h2/p/strong/a structure.
       Fingerprint guard still prevents any re-write on misdetect. */
    const queue = [];
    for (const s of payload.segments) {
      const last = queue[queue.length - 1];
      if (s.type === 'html' && last && last.type === 'html' && last._group) {
        last.html += s.html; last.text += '\n\n' + s.text; last._group.push(s);
      } else if (s.type === 'html') queue.push({ ...s, _group: [s] });
      else queue.push(s);
    }
    mfLog('INFO', 'import.queue', 'segments=' + payload.segments.length + ' queue=' + queue.length + '（连续正文合并富文本 paste）');
    /* Strict serial queue in original order: text and image segments share
       one queue, each fully awaited before the next starts. */
    emitProgress({ percent: 25, phase: '开始写入正文', status: 'working', index: 0, total: payload.imageTotal, name: '' });
    for (const seg of queue) {
      segIndex++;
      progressPercent = Math.max(progressPercent, 25 + 70 * (segIndex - 1) / Math.max(1, queue.length));
      if (seg.type !== 'image') {
        emitProgress({ phase: '写入正文段 ' + segIndex + '/' + queue.length, status: 'working',
          index: imagesDone, total: payload.imageTotal, name: '' });
      }
      if (stopRequested()) {
        mfLog('WARN', 'import.stopped', 'seg=' + segIndex + '/' + queue.length + '（用户停止，剩余未写入）');
        report.push({ kind: 'body', label: '导入已停止', status: 'failed', detail: '你点了停止，剩余内容未写入；已写入部分保留在编辑器，锁已释放可重新导入。' });
        return { ok: false, code: 'stopped', error: '导入已停止（剩余内容未写入）。', next: '检查已写入部分；需要时重新导入（会全删重写）。', probe: p, report };
      }
      const pageErr = pageErrorSignal();
      if (pageErr) {
        mfLog('ERROR', 'page.error', 'text="' + pageErr + '" seg=' + segIndex + '（停队列）');
        report.push({ kind: 'body', label: 'X 页面报错，队列已停止', status: 'failed', detail: '页面错误提示：' + pageErr + '。剩余内容未写入，已写入部分保留。' });
        return { ok: false, code: 'page-error', error: 'X 页面报错（' + pageErr + '），已立即停止队列。', next: '按页面提示刷新，检查草稿已写入部分；不要整篇反复导入。', probe: p, report };
      }
      const rl = rateLimitSignal();
      if (rl) {
        report.push({ kind: 'body', label: '队列已停止', status: 'failed', detail: '检测到 X 限流/验证提示，剩余内容未写入。提示：' + rl });
        return { ok: false, code: 'rate-limited', error: '检测到 X 限流/验证提示，已立即停止队列。', next: '等一段时间、手动完成验证后再继续；不要连续反复导入。', probe: p, report };
      }
      if (consecutiveImgFail >= 3) {
        report.push({ kind: 'image', label: '连续失败熔断', status: 'failed', detail: '连续 3 张图片失败，已停止剩余队列（防重试轰炸）。检查网络/编辑器后用报告逐张重新上传。' });
        mfLog('ERROR', 'import.circuit-breaker', 'consecutiveImgFail=3 remainingSegments=' + (queue.length - segIndex + 1));
        return { ok: false, code: 'consecutive-image-failures',
          error: '连续 3 张图片失败已熔断，剩余内容未写入（已写入部分保留在编辑器）。',
          next: '检查网络/编辑器后，用报告逐张重新上传失败图片；不要整篇反复导入。',
          probe: p, report };
      }
      if (segIndex > 1 && seg.type !== 'image') {
        /* Slow human-like text pacing: random 0.8-2.5s between text
           groups (settings textIntervalMin/MaxMs), never instant dump.
           Format stays rich-text paste per group. */
        const tMin = Number(payload.textIntervalMinMs) || 800;
        const tMax = Math.max(tMin, Number(payload.textIntervalMaxMs) || 2500);
        const waitMs = Math.round(randBetween(tMin, tMax));
        mfLog('DEBUG', 'text.pacing', 'waitMs=' + waitMs);
        await sleep(waitMs);
      }
      const segT0 = Date.now();
      if (seg.type === 'image') {
        mfLog('INFO', 'image.start', 'seg=' + segIndex + '/' + payload.segments.length + ' img=' + ((seg._imgIndex || 0) + 1) + '/' + payload.imageTotal + ' name=' + (seg.name || seg.alt || seg.src));
        /* After EVERY finished image (success or fail), wait a uniform
           random 1-6s (settings) before the next upload starts. Gap is measured from
           previous finish, so text segments in between count toward it,
           and the actual gap is recorded in the report for the user. */
        let gapMs = null;
        if (lastImgFinishedAt) {
          const { min, max } = intervalRange(payload);
          const targetWait = Math.round(randBetween(min, max));
          const alreadyWaited = Date.now() - lastImgFinishedAt;
          if (alreadyWaited < targetWait) {
            const remainWait = targetWait - alreadyWaited;
            const endsAt = Date.now() + remainWait;
            for (;;) {
              const remain = endsAt - Date.now();
              if (remain <= 0) break;
              emitProgress({ index: (seg._imgIndex || 0) + 1, total: payload.imageTotal, name: seg.name || seg.alt || seg.src,
                status: 'waiting', waitMs: targetWait, waitSec: +(targetWait / 1000).toFixed(1), remainSec: +(remain / 1000).toFixed(1) });
              await sleep(Math.min(250, remain));
            }
          }
          gapMs = Date.now() - lastImgFinishedAt;
        }
        const r = await writeImageSegment(bodyEl, seg, payload);
        lastImgFinishedAt = Date.now();
        imagesDone++;
        consecutiveImgFail = r.status === 'failed' ? consecutiveImgFail + 1 : 0;
        report.push({ kind: 'image', label: '图片 ' + (seg.name || seg.alt || ''), status: r.status,
          detail: r.detail + (gapMs != null ? '；距上一张完成间隔 ' + (gapMs / 1000).toFixed(1) + ' 秒' : '；本篇第一张'),
          gapMs, segIndex: payload.segments.indexOf(seg) });
        channels.push('image-paste');
        mfLog(r.status === 'failed' ? 'ERROR' : 'INFO', 'image.done', 'name=' + (seg.name || seg.alt || '') + ' status=' + r.status +
          ' gapMs=' + (gapMs == null ? '-' : gapMs) + ' tookMs=' + (Date.now() - segT0) + ' detail=' + r.detail);
      } else {
        mfLog('DEBUG', 'text.start', 'seg=' + segIndex + '/' + payload.segments.length + ' chars=' + String(seg.text || '').length + ' hash=' + hashPrefix(seg.text));
        const ch = await writeHtmlSegment(bodyEl, seg);
        mfLog(/unverified/.test(ch) ? 'WARN' : 'INFO', 'text.done', 'seg=' + segIndex + ' channel=' + ch + ' tookMs=' + (Date.now() - segT0) +
          ' editorChars=' + bodyText(bodyEl).trim().length + ' editorImgs=' + bodyEl.querySelectorAll('img').length);
        channels.push(ch);
        report.push({ kind: 'body', label: '正文段', status: /unverified/.test(ch) ? 'degraded' : 'success', detail: '写入通道：' + ch });
      }
      placeCaret(bodyEl, 'append');
      progressPercent = Math.max(progressPercent, 25 + 70 * segIndex / Math.max(1, queue.length));
      emitProgress({ phase: seg.type === 'image' ? '图片已处理' : '正文段已写入',
        status: 'working', index: imagesDone, total: payload.imageTotal,
        name: seg.type === 'image' ? (seg.name || seg.alt || seg.src || '') : '' });
      await sleep(60);
    }
    bodyEl.dispatchEvent(new InputEvent('input', { bubbles: true }));
    const landed = bodyText(bodyEl).trim().length + bodyEl.querySelectorAll('img').length;
    if (!landed && payload.segments.length) {
      return { ok: false, code: 'write-rejected', error: '找到正文区但写入被编辑器拒绝（通道：' + Array.from(new Set(channels)).join(' + ') + '）。下一步：把诊断报告回贴，并说明编辑页截图。', probe: p, report };
    }
    /* Post-import self-check: every paragraph fingerprint must appear
       exactly once more than baseline. More = duplicate, say so loudly. */
    emitProgress({ percent: 97, phase: '导入自检', status: 'working', index: imagesDone, total: payload.imageTotal, name: '' });
    await sleep(400);
    const afterNorm = normText(bodyText(bodyEl));
    const dups = [], missing = [];
    const expected = {};
    checkSegs.forEach(({ fps }) => fps.forEach((f) => { expected[f] = (expected[f] || 0) + 1; }));
    const seenFp = new Set();
    checkSegs.forEach(({ seg, fps, before }) => {
      fps.forEach((f, i) => {
        if (seenFp.has(f)) return; seenFp.add(f);
        const now = countNorm(afterNorm, f);
        const want = before[i] + expected[f];
        if (now > want) dups.push({ text: String(seg.text || '').split('\n')[0].slice(0, 40), count: now - before[i], expected: expected[f] });
        else if (now < want) missing.push(String(seg.text || '').split('\n')[0].slice(0, 40));
      });
    });
    const placeholderLeft = (bodyText(bodyEl).match(/\[图片: [^\]]+\]/g) || []);
    mfLog(dups.length || placeholderLeft.length ? 'ERROR' : 'INFO', 'import.selfcheck', 'dups=' + dups.length + ' missing=' + missing.length + ' placeholders=' + placeholderLeft.length + ' editorChars=' + bodyText(bodyEl).trim().length + ' editorImgs=' + bodyEl.querySelectorAll('img').length);
    if (dups.length || placeholderLeft.length) {
      report.push({ kind: 'body', label: '⚠️ 导入自检发现重复/残留占位', status: 'failed',
        detail: (dups.length ? '以下段落出现多次：' + dups.map((d) => '「' + d.text + '」×' + d.count).join('、') + '。' : '') +
          (placeholderLeft.length ? '残留图片占位：' + placeholderLeft.join('、') + '（对应图片失败，见上方逐张报告）。' : '') +
          '处理：先不要发布；在编辑器里按 Cmd/Ctrl+Z 逐步撤销本次导入，或删掉重复段落；也可以新建空白草稿重新导入。' });
      return { ok: false, code: 'duplicate-detected', channel: Array.from(new Set(channels)).join(' + '),
        error: '导入自检发现重复段落/残留占位，已在报告标红，不要直接发布。', next: 'Cmd/Ctrl+Z 撤销或删重复段后检查；或新建空白草稿重新导入。',
        probe: p, report, bodyTextLen: landed, selfCheck: { dups, missing, placeholderLeft } };
    }
    report.push({ kind: 'body', label: '导入自检', status: missing.length ? 'degraded' : 'success',
      detail: '段落计数对比：' + checkSegs.length + ' 个正文段，每段出现次数正常（无重复）' +
        (missing.length ? '；未检测到落入：' + missing.join('、') : '') +
        '；图片占位无残留；导入前已有 ' + existing.textLen + ' 字/' + existing.imgCount + ' 图（导入时已全删）' });
    emitProgress({ percent: 100, phase: '导入完成', status: 'done', index: imagesDone, total: payload.imageTotal, name: '' });
    return { ok: true, channel: Array.from(new Set(channels)).join(' + '), probe: p, report, bodyTextLen: landed, selfCheck: { dups, missing, placeholderLeft } };
  }

  /* Singleton listener: uninstall the previous version's handler AND
     invalidate it by token, so even if removeEventListener missed (old
     closure from a previous injection), the old handler is inert.
     Double listeners = every image inserted twice (user confirmed). */
  if (window.__md2xInjectorHandler) window.removeEventListener('message', window.__md2xInjectorHandler);
  const myToken = {};
  window.__md2xInjectorToken = myToken;
  window.__md2xInjectorHandler = async (e) => {
    if (window.__md2xInjectorToken !== myToken) return; /* superseded listener */
    if (e.source !== window || e.origin !== location.origin || !e.data || e.data.source !== 'md2x-articles-content') return;
    const { id, type, payload } = e.data;
    let result;
    try {
      if (type === 'stop') {
        window.__md2xStopRequested = true;
        const had = window.__md2xImportLock;
        mfLog('WARN', 'import.stop-requested', 'runningId=' + (had ? had.id : 'none'));
        result = { ok: true, code: 'stop-requested', stopped: !!had,
          error: had ? '已请求停止，队列将在当前步骤后中断并释放锁。' : '当前没有正在进行的导入，锁已清除。' };
        if (!had) { try { localStorage.removeItem('md2xImportLock'); } catch (e) { /* ignore */ } }
      } else if (type === 'probe') {
        result = probe();
        if (!result.bodyFound && result.pageKind === 'edit' && payload && payload.manual) { await activateAndRelocate(); result = probe(); }
      } else {
        /* Global import lock: same importId only ever processed once;
           a second import while one is running is rejected, not queued.
           Covers double content-scripts / double panel sends. */
        const importId = (payload && payload.importId) || ('no-id-' + id);
        /* Cross-version lock: window marker + localStorage timestamp.
           Old injector listeners share the MAIN-world window, and the
           localStorage copy survives injector replacement, so a stale
           listener from a previous version still sees the lock. */
        let lsLock = null;
        try { lsLock = JSON.parse(localStorage.getItem('md2xImportLock') || 'null'); } catch (e) { /* ignore */ }
        const lock = window.__md2xImportLock || lsLock;
        const lockAge = lock ? Date.now() - lock.startedAt : Infinity;
        if (lock && lockAge < 11 * 60 * 1000) {
          const same = lock.id === importId;
          mfLog('WARN', 'import.duplicate-rejected', 'importId=' + importId + ' runningId=' + lock.id +
            ' same=' + same + ' injector=' + INJECTOR_VERSION);
          result = { ok: false, code: same ? 'duplicate-import' : 'import-in-progress',
            error: same ? '同一导入请求重复到达，已忽略第二次（防每图插两次）。' : '已有导入正在进行，已拒绝第二个导入。',
            next: '等当前导入完成后再导入。', report: [],
            log: logCtx ? logCtx.lines.slice() : [] };
          window.postMessage({ source: 'md2x-articles-injector', id, result }, '*');
          return;
        }
        if (lock) mfLog('WARN', 'import.lock-timeout-released', 'stale lock id=' + lock.id + ' ageMs=' + lockAge + '（锁超时自动释放）');
        window.__md2xStopRequested = false;
        window.__md2xImportLock = { id: importId, startedAt: Date.now(), version: INJECTOR_VERSION };
        try { localStorage.setItem('md2xImportLock', JSON.stringify(window.__md2xImportLock)); } catch (e) { /* ignore */ }
        const pageErrors = [];
        const onPageError = (ev) => { try { pageErrors.push(String((ev && (ev.message || (ev.error && ev.error.message))) || ev).slice(0, 200)); } catch (e) { /* ignore */ } };
        const onRejection = (ev) => { try { pageErrors.push('unhandledrejection: ' + String(ev && ev.reason && (ev.reason.message || ev.reason) || '').slice(0, 180)); } catch (e) { /* ignore */ } };
        window.addEventListener('error', onPageError);
        window.addEventListener('unhandledrejection', onRejection);
        try {
          result = await doImport({ ...payload, importId });
          if (pageErrors.length) {
            mfLog('ERROR', 'page.js-error', 'count=' + pageErrors.length + ' first="' + pageErrors[0] + '"');
            if (result && typeof result === 'object') {
              result.pageErrors = pageErrors.slice(0, 5);
              if (result.report) result.report.push({ kind: 'body', label: '页面 JS 错误（导入期间捕获）', status: 'degraded', detail: pageErrors.slice(0, 3).join('；') + '。若页面要求刷新，先刷新再检查草稿，不要整篇重导。' });
            }
          }
        } finally {
          window.removeEventListener('error', onPageError);
          window.removeEventListener('unhandledrejection', onRejection);
          if (window.__md2xImportLock && window.__md2xImportLock.id === importId) {
            window.__md2xImportLock = null;
            try { localStorage.removeItem('md2xImportLock'); } catch (e) { /* ignore */ }
          }
        }
      }
      if (type === 'import' && result && typeof result === 'object') {
        mfLog(result.ok ? 'INFO' : 'ERROR', 'import.end', 'ok=' + !!result.ok + (result.code ? ' code=' + result.code : '') +
          ' importId=' + ((payload && payload.importId) || '-') + ' injector=' + INJECTOR_VERSION);
        result.log = logCtx ? logCtx.lines.slice() : [];
      }
    }
    catch (err) { result = { ok: false, error: String(err && err.message || err) }; }
    window.postMessage({ source: 'md2x-articles-injector', id, result }, '*');
  };
  window.addEventListener('message', window.__md2xInjectorHandler);
})();
