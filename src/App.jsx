import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from './store.js';
import { TopBar, StatusBar, Tabs } from './components.jsx';
import { DraftView, HistoryView, SettingsView } from './views.jsx';
import {
  useDraft, useTheme, useMarkdownConvert, useProbe, useImport, useHistory, useToast, useAutoFolder,
  isDemo, demoView,
} from './hooks.js';
import { resolveSegments } from './localImages.js';
import { renderTablePng } from './tableImage.js';

const DEMO_MD = `---
title: 用 Markdown 写好一篇 X 文章
cover: assets/cover.png
---

# 用 Markdown 写好一篇 X 文章

在本地起草，让纯文本成为唯一事实来源，然后一键发布。

## 为什么是 Markdown

- **可迁移** —— 纯文本永远可读
- *更专注* —— 没有工具栏干扰
- \`更精确\` —— 代码就是代码

### 细节

> 写作和排版分开。

| 元素 | 结果 |
|---|---|
| 表格 | 原生表格 |

\`\`\`js
const x = 1;
\`\`\`

---

![流水线](https://example.com/pipeline.png)

#### 深层标题

正文 [链接](https://example.com) 与 ~~删除线~~。
`;

function seedDemo() {
  const v = demoView();
  const set = useStore.getState().set;
  const hist = [
    { title: '深入理解 React Server Components', md: '# 深入理解 React Server Components\n\n正文', at: Date.now() - 86400000 * 3 },
    { title: '我的 2026 阅读清单', md: '# 我的 2026 阅读清单\n\n- 书', at: Date.now() - 86400000 * 6 },
    { title: 'Rust 异步入门笔记', md: '# Rust 异步入门笔记\n\n> 引用', at: Date.now() - 86400000 * 12 },
  ];
  const base = { md: DEMO_MD, history: hist, view: 'draft', editMode: 'edit', capOpen: false };
  if (v === 'preview') Object.assign(base, { editMode: 'preview' });
  if (v === 'cap') Object.assign(base, { editMode: 'preview', capOpen: true });
  if (v === 'report') Object.assign(base, {
    editMode: 'preview', capOpen: false,
    precheck: { inArticles: true, bodyFound: true, draftDetected: true, path: '/compose/articles/edit/1912345678901234567', hint: '' },
    report: { ok: true, items: [
      { label: '二级标题 → Heading', status: 'success', detail: '成功 · 原生 header-one' },
      { label: '三级标题 → Subheading', status: 'success', detail: '成功 · 原生 header-two' },
      { label: '粗体 / 斜体 / 删除线', status: 'success', detail: '成功 · 原生 inline style' },
      { label: '链接', status: 'success', detail: '成功 · LINK entity 原生' },
      { label: '列表', status: 'success', detail: '成功 · 原生 list-item' },
      { label: '引用', status: 'success', detail: '成功 · 原生 blockquote' },
      { label: '表格 → 原生表格', status: 'degraded', detail: '降级 · 保留可读文本' },
      { label: '代码块 → 原生代码块', status: 'degraded', detail: '降级 · pre 保留缩进' },
      { label: '分割线 → DIVIDER', status: 'degraded', detail: '降级 · 文本分隔线' },
    ] },
  });
  if (v === 'history') Object.assign(base, { view: 'history' });
  if (v === 'settings') Object.assign(base, { view: 'settings' });
  if (v === 'settings-media') Object.assign(base, { view: 'settings', defaultFolderName: 'images',
    rememberedFolders: [{ name: 'images', dir: 'images', at: Date.now() }] });
  if (v === 'folder') Object.assign(base, { editMode: 'edit',
    md: '# 示例文章\n\n正文一段。\n\n【插图：![示意图](images/02-diagram.jpg)】\n\n【插图：![封面](images/01-cover.jpg)】\n' });
  if (v.startsWith('theme-')) Object.assign(base, { view: 'settings', theme: v.slice(6) });
  set(base);
}

export default function App() {
  const view = useStore((s) => s.view);
  const toastMsg = useStore((s) => s.toast);
  const imgProgress = useStore((s) => s.imgProgress);
  const set = useStore((s) => s.set);
  const { saveNow } = useDraft();
  useTheme();
  const conv = useMarkdownConvert();
  const { needed: neededFolders } = useAutoFolder(conv.images);
  const { probe, error: probeError, dots, fetching, reprobe } = useProbe();
  const hist = useHistory();
  const importMut = useImport();
  const toast = useToast();
  useEffect(() => { if (isDemo()) seedDemo(); }, []);
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.onMessage) return undefined;
    const onMsg = (msg) => {
      if (msg && msg.source === 'md2x-articles-progress') set({ imgProgress: msg.info });
    };
    chrome.runtime.onMessage.addListener(onMsg);
    return () => chrome.runtime.onMessage.removeListener(onMsg);
  }, [set]);

  const [precheckBusy, setPrecheckBusy] = useState(false);
  const [precheckAt, setPrecheckAt] = useState('');
  const doPrecheck = useCallback(async (silent) => {
    /* Always fresh probe + visible feedback. Old code reused stale
       probe state, so clicking 预检 appeared to do nothing. */
    if (!silent) setPrecheckBusy(true);
    try {
      const r = await window.Md2xShared.askXPage('probe', { manual: !silent });
      if (r && !r.error) {
        set({ precheck: r, view: 'draft' });
        setPrecheckAt(new Date().toLocaleTimeString());
        if (!silent) requestAnimationFrame(() => {
          const card = document.getElementById('mf-precheck-card');
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        if (!silent) toast(r.structure && !r.structure.ok
          ? '预检完成：编辑器结构不符，X 可能改版，导入会停止'
          : r.bodyFound ? '预检完成：编辑器就绪，已有 ' + (r.existing ? r.existing.textLen : 0) + ' 字/' + (r.existing ? r.existing.imgCount : 0) + ' 图'
          : '预检完成：' + (r.hint || '未定位编辑器'));
      } else if (!silent) {
        set({ view: 'draft', report: { ok: false, items: [{ label: '预检/连接失败', status: 'failed',
          detail: ((r && r.error) || '没连上 X 页面') + ((r && r.next) ? ' 下一步：' + r.next : '') }] } });
        toast('预检失败，详情见下方报告');
      }
    } catch (e) {
      if (!silent) toast('预检失败：' + e.message);
    } finally { if (!silent) setPrecheckBusy(false); }
  }, [set, toast]);
  /* Auto precheck: panel open, switching to draft view, draft change
     (debounced). Result card shows without clicking. */
  const mdForPrecheck = useStore((s) => s.md);
  useEffect(() => { doPrecheck(true); }, [doPrecheck]);
  useEffect(() => { if (view === 'draft') doPrecheck(true); }, [view, doPrecheck]);
  useEffect(() => {
    if (view !== 'draft') return undefined;
    const t = setTimeout(() => doPrecheck(true), 4000); /* typing must not probe-spam the page */
    return () => clearTimeout(t);
  }, [mdForPrecheck, view, doPrecheck]);

  const importInFlight = useRef(false);
  const progressClearTimer = useRef(null);
  const [importBusy, setImportBusy] = useState(false);
  const doImportOnce = useCallback(async () => {
    const { md, coverAuto, coverKeepInBody, coverChoice, captionOn, tableToImage, uploadIntervalMin, uploadIntervalMax, textSpeed, verboseLog, logLevel } = useStore.getState();
    if (!md.trim()) { set({ imgProgress: null }); toast('先粘贴或拖入 Markdown'); return; }
    const r = conv.convertNow();
    set({ imgProgress: { percent: 6, phase: '解析 Markdown 完成', status: 'preparing', index: 0, total: 0, name: '' } });
    /* Fixed flow: import deletes whatever is in the editor, verifies
       empty, then writes. No overwrite/append choice (user decision). */
    /* tables -> PNG image segments (or text html when toggle off), in place */
    const withTables = r.segments.map((seg) => {
      if (seg.type !== 'table') return seg;
      if (!tableToImage) return { type: 'html', html: seg.html, text: seg.text };
      try {
        return { type: 'image', src: 'table.png', name: '表格.png', alt: seg.caption || '表格', caption: seg.caption || '表格', imgKind: 'data', dataUrl: renderTablePng(seg.rows) };
      } catch (e) { return { type: 'html', html: seg.html, text: seg.text }; }
    });
    let segments = await resolveSegments(withTables);
    set({ imgProgress: { percent: 9, phase: '图片匹配中', status: 'preparing', index: 0, total: segments.filter((x) => x.type === 'image').length, name: '' } });
    /* Cover: first image via precise sr-only cover input (default on,
       can disable). Not found in editor = skip, no error, falls back
       to body. */
    let cover = null, coverFallbackToBody = false;
    /* Explicit cover choice from assets row wins over coverAuto:
       none = no cover; file = local file; image = chosen matched image. */
    if (coverChoice && coverChoice.kind === 'file' && coverChoice.dataUrl) {
      cover = { type: 'image', src: coverChoice.name, name: coverChoice.name, alt: '封面', imgKind: 'data', dataUrl: coverChoice.dataUrl };
    } else if (coverChoice && coverChoice.kind === 'image' && coverChoice.src) {
      const dupIdx = segments.findIndex((x) => x.type === 'image' && x.src === coverChoice.src);
      if (dupIdx >= 0) {
        cover = segments[dupIdx];
        if (!coverKeepInBody) { segments = segments.filter((_, i) => i !== dupIdx); coverFallbackToBody = true; }
      } else {
        const seg = { type: 'image', src: coverChoice.src, alt: '封面', name: coverChoice.name || coverChoice.src.split('/').pop(),
          imgKind: /^https?:/.test(coverChoice.src) ? 'remote' : /^data:/.test(coverChoice.src) ? 'data' : 'local' };
        [cover] = await resolveSegments([seg]);
      }
    } else if (!coverChoice && coverAuto) {
      if (r.cover) {
        const coverSeg = { type: 'image', src: r.cover, alt: '封面', name: r.cover.split('/').pop(),
          imgKind: /^https?:/.test(r.cover) ? 'remote' : /^data:/.test(r.cover) ? 'data' : 'local' };
        [cover] = await resolveSegments([coverSeg]);
        const dupIdx = segments.findIndex((x) => x.type === 'image' && x.src === r.cover);
        if (dupIdx >= 0 && !coverKeepInBody) { segments = segments.filter((_, i) => i !== dupIdx); coverFallbackToBody = true; }
      } else {
        const firstIdx = segments.findIndex((x) => x.type === 'image' && x.name !== '表格.png');
        if (firstIdx >= 0) {
          cover = segments[firstIdx];
          if (!coverKeepInBody) { segments = segments.filter((_, i) => i !== firstIdx); coverFallbackToBody = true; }
        }
      }
    }
    const imgCount = segments.filter((x) => x.type === 'image').length + (cover ? 1 : 0);
    const imgBytes = segments.reduce((a, x) => a + (x.dataUrl ? x.dataUrl.length * 0.75 : 0), 0) +
      (cover && cover.dataUrl ? cover.dataUrl.length * 0.75 : 0);
    /* Repeat-import reminder. */
    try {
      const lastAt = await window.Md2xShared.store.get('lastImportAt');
      if (lastAt && Date.now() - lastAt < 10 * 60 * 1000 &&
          !confirm('距上次导入不到 10 分钟。仍要继续？')) { set({ imgProgress: null }); return; }
    } catch (e) { /* best-effort */ }
    if ((imgCount > 20 || imgBytes > 25 * 1024 * 1024) &&
        !confirm('本篇 ' + imgCount + ' 张图片、约 ' + Math.round(imgBytes / 1048576) + 'MB，串行上传耗时较长。仍要继续？')) { set({ imgProgress: null }); return; }
    set({ lastSegments: segments, imgProgress: { percent: 12, phase: '已发送到编辑器，等待写入', status: 'working', index: 0, total: segments.filter((x) => x.type === 'image').length, name: '' } });
    const unresolved = segments.filter((x) => x.type === 'image' && x.unresolved);
    try { await window.Md2xShared.store.set('lastImportAt', Date.now()); } catch (e) { /* ignore */ }
    const res = await importMut.mutateAsync({ title: r.title, segments, cover, coverFallbackToBody, captionOn, logLevel: verboseLog ? logLevel : 'ERROR', uploadIntervalMinMs: uploadIntervalMin * 1000, uploadIntervalMaxMs: uploadIntervalMax * 1000, textIntervalMinMs: textSpeed === 'fast' ? 150 : textSpeed === 'normal' ? 400 : 800, textIntervalMaxMs: textSpeed === 'fast' ? 500 : textSpeed === 'normal' ? 1200 : 2500 });
    if (res && res.ok) {
      const prevP = useStore.getState().imgProgress || {};
      set({ report: { ok: true, items: res.report }, lastLog: res.log || [], view: 'draft',
        imgProgress: { ...prevP, percent: 100, phase: '导入完成', status: 'done',
          index: prevP.total || 0, name: prevP.name || '' } });
      clearTimeout(progressClearTimer.current);
      progressClearTimer.current = setTimeout(() => {
        const cur = useStore.getState().imgProgress;
        if (cur && cur.status === 'done') set({ imgProgress: null });
      }, 3500);
      const failedImgs = (res.report || []).filter((i) => (i.kind === 'image' || i.kind === 'cover') && i.status === 'failed').length;
      toast(failedImgs
        ? '正文已写入，但 ' + failedImgs + ' 张图片失败，见报告逐张说明'
        : '已写入编辑器（通道：' + res.channel + '），检查后自己点发布');
      await hist.add({ title: r.title || md.split('\n')[0].replace(/^#+\s*/, '').slice(0, 40), md, at: Date.now() });
    } else {
      const prevP = useStore.getState().imgProgress || {};
      set({ imgProgress: { ...prevP, status: res && res.code === 'stopped' ? 'stopped' : 'failed',
        phase: res && res.code === 'stopped' ? '导入已停止' : '导入失败' } });
      clearTimeout(progressClearTimer.current);
      progressClearTimer.current = setTimeout(() => {
        const cur = useStore.getState().imgProgress;
        if (cur && (cur.status === 'failed' || cur.status === 'stopped')) set({ imgProgress: null });
      }, 6000);
      if (res && res.report) set({ report: { ok: false, items: res.report }, lastLog: res.log || [] });
      toast(res && res.code === 'stopped' ? '导入已停止，锁已释放' : '导入失败：' + ((res && res.error) || '未知错误') + (unresolved.length ? '（另有 ' + unresolved.length + ' 张本地图未匹配）' : ''));
    }
  }, [conv, hist, importMut, set, toast]);
  const doImport = useCallback(async () => {
    /* Guard from the very start: isPending only turns true at mutateAsync,
       but preparation (resolveSegments/confirm) takes time — a second
       click / Ctrl+Enter in that window sent a second import (new
       importId, user log duplicate-rejected same=false). */
    if (importInFlight.current || importMut.isPending) return;
    importInFlight.current = true; setImportBusy(true);
    clearTimeout(progressClearTimer.current);
    set({ imgProgress: { percent: 2, phase: '准备导入', status: 'preparing', index: 0, total: 0, name: '' } });
    try { await doImportOnce(); }
    finally { importInFlight.current = false; setImportBusy(false); }
  }, [conv, hist, importMut, set, toast]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); doImport(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doImport]);

  return (
    <div className="app">
      <TopBar />
      <StatusBar probe={probe} error={probeError} dots={dots} fetching={fetching || precheckBusy} reprobe={() => doPrecheck(false)} />
      <Tabs />
      {view === 'draft' && <DraftView conv={conv} probe={probe} saveNow={saveNow} neededFolders={neededFolders} />}
      {view === 'history' && <HistoryView hist={hist} />}
      {view === 'settings' && <SettingsView hist={hist} probe={probe} reprobe={reprobe} />}
      {view === 'draft' && (
        <footer className="footer">
          {imgProgress && (importBusy || importMut.isPending || ['done', 'failed', 'stopped'].includes(imgProgress.status)) && (() => {
            const pct = Math.max(0, Math.min(100, Math.round(
              imgProgress.percent != null ? imgProgress.percent
                : ((imgProgress.index - (['success', 'failed'].includes(imgProgress.status) ? 0 : 1)) / Math.max(1, imgProgress.total || 1)) * 100)));
            const statusText = { preparing: '准备中', working: '写入中', uploading: '上传中',
              retrying: '重试中（第' + imgProgress.attempt + '次）',
              waiting: '串行间隔等待 ' + (imgProgress.remainSec != null ? imgProgress.remainSec : imgProgress.waitSec) + ' 秒',
              'waiting-confirm': '等待你确认裁剪（点完自动继续，不会重试）',
              success: '成功', failed: '失败', done: '完成', stopped: '已停止' }[imgProgress.status] || imgProgress.status;
            const label = imgProgress.phase
              ? imgProgress.phase + (imgProgress.name ? ' · ' + imgProgress.name : '')
              : '图片 ' + imgProgress.index + '/' + imgProgress.total + (imgProgress.name ? ' · ' + imgProgress.name : '');
            return (
              <div className="img-progress" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="导入进度">
                <div className="row">
                  <span className="prog-label" title={label}>{label}</span>
                  <span className="st">{statusText}</span>
                  <span className="pct">{pct}%</span>
                </div>
                <div className="bar"><i className={imgProgress.status === 'done' ? 'done' : imgProgress.status === 'failed' ? 'fail' : ''} style={{ width: pct + '%' }} /></div>
                {imgProgress.total > 0 && imgProgress.phase && (
                  <div className="prog-sub">图片 {Math.min(imgProgress.index || 0, imgProgress.total)}/{imgProgress.total}{imgProgress.name ? ' · ' + imgProgress.name : ''}</div>
                )}
              </div>
            );
          })()}
          <div className="footer-inner">
            <span className="stats">{conv.stats.chars} 字 · {conv.stats.lines} 行 · UTF-8</span>
            <button type="button" className="btn-outline" disabled={precheckBusy} onClick={() => doPrecheck(false)}>{precheckBusy ? '预检中…' : (precheckAt ? '预检 ✓ ' + precheckAt : '预检')}</button>
            {(importMut.isPending || importBusy) && (
              <button type="button" className="btn-outline btn-stop" onClick={async () => {
                const r = await window.Md2xShared.askXPage('stop', {});
                toast(r && r.ok ? '已请求停止，队列中断后锁自动释放' : '停止请求失败：' + ((r && r.error) || '无响应'));
              }}>停止</button>
            )}
            <button type="button" className="btn-primary" disabled={importMut.isPending || importBusy} onClick={doImport}>
              {(importMut.isPending || importBusy) ? '导入中…' : '导入到 X'}
            </button>
          </div>
        </footer>
      )}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}
