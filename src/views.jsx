import React, { Component, memo, useCallback, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useStore } from './store.js';
import { Badge, CapRow, VirtualRows, Toggle, SettingRow } from './components.jsx';
import { useToast, demoView } from './hooks.js';
import { pickImageFolder, pickMarkdownFile, rememberMdFileHandle, registerFileList, findLocalImage, localImageCount, restoreFoldersFor, listRememberedFolders, clearRememberedFolders } from './localImages.js';

const S = () => window.Md2xShared;
/* Preview shows the article title once: if body already starts with the same H1, don't prepend it. */
function previewHtml(result) {
  if (!result.title) return result.html;
  const firstH1 = result.html.match(/^<h1>([\s\S]*?)<\/h1>/);
  const strip = (h) => h.replace(/<[^>]+>/g, '').trim();
  if (firstH1 && strip(firstH1[1]) === result.title.trim()) return result.html;
  return '<h1>' + S().esc(result.title) + '</h1>' + result.html;
}


/* Cover thumbnail: local matched File -> object URL (cached), remote/data src direct. */
const thumbCache = new WeakMap();
function coverThumb(im) {
  if (!im) return null;
  if (/^(https?:|data:|blob:)/.test(im.src)) return im.src;
  const f = findLocalImage(im.src);
  if (!f) return null;
  if (!thumbCache.has(f)) thumbCache.set(f, URL.createObjectURL(f));
  return thumbCache.get(f);
}
const CoverMark = ({ on }) => (
  <span className={'cover-mark' + (on ? ' on' : '')} aria-hidden="true">{on ? '✓' : ''}</span>
);

/* Preview failures show an error + way back, never a dead click. */
class PreviewBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error('md2x-articles preview failed', error); }
  render() {
    if (this.state.error) {
      return (
        <div className="preview">
          <p className="note">预览渲染失败：{String(this.state.error.message || this.state.error)}</p>
          <button type="button" className="pill-btn" onClick={() => { this.setState({ error: null }); this.props.onBack(); }}>回到编辑</button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ---------- Draft view: editor / preview / assets / capability / precheck / report ---------- */
export function DraftView({ conv, probe, saveNow, neededFolders = [] }) {
  const { md, editMode, capOpen, fontSize, wrap, folderName, localTick, folderRestore, mdFileHint, mdFileName, coverAuto, coverKeepInBody, coverChoice } = useStore();
  const set = useStore((s) => s.set);
  const toast = useToast();
  const taRef = useRef(null);
  const fileRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const { result, images } = conv;

  const grouped = useMemo(() => {
    const map = new Map();
    result.items.forEach((it) => {
      const k = it.label + '|' + it.status;
      if (map.has(k)) map.get(k).count++;
      else map.set(k, { ...it, count: 1 });
    });
    return [...map.values()];
  }, [result.items]);
  const summary = useMemo(() => {
    const c = { native: 0, attempt: 0, degraded: 0 };
    result.items.forEach((i) => { if (c[i.status] != null) c[i.status]++; });
    return `${c.native} 原生 · ${c.attempt} 图片/表格 · ${c.degraded} 降级`;
  }, [result.items]);

  const displayImages = useMemo(() => {
    const list = [...images.list];
    if (images.cover && !list.some((x) => x.src === images.cover)) {
      list.unshift({ src: images.cover, alt: '封面', name: images.cover.split('/').pop(), imgKind: /^https?:/.test(images.cover) ? 'remote' : 'local' });
    }
    return list;
  }, [images]);
  const localImages = displayImages.filter((x) => x.imgKind === 'local');
  const matchedCount = localImages.filter((x) => findLocalImage(x.src)).length;
  void localTick;
  const wrapSel = useCallback((before, after = before, placeholder = '文字') => {
    const ta = taRef.current; if (!ta) return;
    const { selectionStart: a, selectionEnd: b, value } = ta;
    const sel = value.slice(a, b) || placeholder;
    const next = value.slice(0, a) + before + sel + after + value.slice(b);
    set({ md: next });
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(a + before.length, a + before.length + sel.length); });
  }, [set]);
  const linePrefix = useCallback((prefix) => {
    const ta = taRef.current; if (!ta) return;
    const { selectionStart: a, value } = ta;
    const start = value.lastIndexOf('\n', a - 1) + 1;
    set({ md: value.slice(0, start) + prefix + value.slice(start) });
    requestAnimationFrame(() => ta.focus());
  }, [set]);

  const loadFile = useCallback(async (f, handle) => {
    if (!f) return;
    if (handle) { rememberMdFileHandle(handle); set({ mdFileName: handle.name }); } /* folder picker opens at this .md's directory */
    if (/^image\//.test(f.type)) {
      const n = registerFileList([f]);
      set({ localTick: useStore.getState().localTick + 1 });
      toast(n ? '已登记图片 ' + f.name + '，导入时按文件名匹配' : '不是图片文件');
      return;
    }
    const rel = f.webkitRelativePath || '';
    const hint = rel.includes('/') ? rel.split('/').slice(0, -1).join('/') : '';
    set({ md: await f.text(), editMode: 'edit', mdFileHint: hint });
    toast('已载入 ' + f.name + (hint ? '（所在文件夹：' + hint + '）' : ''));
  }, [set, toast]);
  const dirRef = useRef(null);
  const coverFileRef = useRef(null);
  const [coverOpen, setCoverOpen] = useState(false);
  const neededDir = neededFolders.length ? neededFolders[0].dir : '';
  const connectFolder = useCallback(async () => {
    try {
      /* Remembered folder for this Markdown path: re-grant without picker. */
      if (folderRestore && folderRestore.dir) {
        const [r] = await restoreFoldersFor([folderRestore.dir], { request: true });
        if (r && r.status === 'connected') {
          set({ folderName: r.name, folderRestore: null, localTick: useStore.getState().localTick + 1 });
          toast('已恢复文件夹 ' + r.name + '，登记 ' + r.count + ' 张图片');
          return;
        }
      }
      const r = await pickImageFolder({ dir: neededDir || undefined });
      set({ folderName: r.folder, folderRestore: null, rememberedFolders: await listRememberedFolders(), localTick: useStore.getState().localTick + 1 });
      toast((r.restored ? '已恢复文件夹 ' : '已连接文件夹 ') + r.folder + '，登记 ' + r.count + ' 张图片（已记住，下次自动匹配）');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (dirRef.current) dirRef.current.click(); /* fallback: webkitdirectory picker */
    }
  }, [set, toast, folderRestore, neededDir]);

  const svg = (d) => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>);
  const tools = [
    [<span className="glyph b">B</span>, () => wrapSel('**'), '粗体'],
    [<span className="glyph i">I</span>, () => wrapSel('*'), '斜体'],
    ['H#', () => linePrefix('## '), '二级标题'], ['</>', () => wrapSel('`'), '行内代码'],
    [svg('M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.7-1.7'), () => wrapSel('[', '](https://)', '链接文字'), '链接'],
    [svg('M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M9 9h.01'), () => wrapSel('![', '](https://)', '图片说明'), '图片'],
    [svg('M4 5h16v14H4zM4 10h16M4 15h16M10 5v14M16 5v14'), () => set({ md: useStore.getState().md + '\n\n| 列1 | 列2 |\n|---|---|\n|  |  |\n' }), '表格'],
  ];

  return (
    <main>
      <div className="draft-head">
        <span className="label">MARKDOWN 草稿</span>
        <span className="spacer" />
        <button className="text-btn" onClick={async () => { await saveNow(); toast('草稿已保存到本机'); }}>保存</button>
        <button className="text-btn" onClick={() => { if (confirm('清空当前草稿？')) set({ md: '', report: null, precheck: null }); }}>清空</button>
        <button className="import-md" onClick={async () => {
          try { const { file, handle } = await pickMarkdownFile(); loadFile(file, handle); }
          catch (e) { if (!e || e.name !== 'AbortError') fileRef.current.click(); }
        }}>↓ 导入 .md</button>
        <input ref={fileRef} type="file" accept=".md,.markdown,.txt" hidden onChange={(e) => loadFile(e.target.files[0])} />
      </div>

      <section className="card">
        <div className="toolbar">
          {tools.map(([label, fn, title]) => (
            <button key={title} className="tool" title={title} disabled={editMode !== 'edit'}
              style={editMode !== 'edit' ? { opacity: .35 } : null} onClick={fn}>{label}</button>
          ))}
          <div className="mode-seg">
            <button type="button" className={editMode === 'edit' ? 'on' : ''} onClick={() => set({ editMode: 'edit' })}>编辑</button>
            <button type="button" className={editMode === 'preview' ? 'on' : ''} onClick={() => set({ editMode: 'preview' })}>预览</button>
          </div>
        </div>
        {editMode === 'edit' ? (
          <textarea ref={taRef}
            className={'editor fs-' + fontSize + (wrap ? '' : ' nowrap') + (drag ? ' dragover' : '')}
            value={md} spellCheck={false}
            placeholder={'把 Markdown 粘贴到这里，或把 .md 文件拖进来…\n\n# 文章标题\n\n正文，支持 **粗体**、列表、引用、代码块、表格、图片。'}
            onChange={(e) => set({ md: e.target.value })}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={async (e) => {
              e.preventDefault(); setDrag(false);
              const files = Array.from(e.dataTransfer.files || []);
              const imgs = files.filter((f) => /^image\//.test(f.type));
              if (imgs.length) {
                const n = registerFileList(imgs);
                set({ localTick: useStore.getState().localTick + 1 });
                toast('已登记 ' + n + ' 张图片，导入时按文件名匹配');
              } else if (files[0]) {
                /* Record the dropped .md handle so the folder picker opens at its directory. */
                let handle = null;
                try {
                  const item = Array.from(e.dataTransfer.items || []).find((i) => i.kind === 'file');
                  if (item && item.getAsFileSystemHandle) handle = await item.getAsFileSystemHandle();
                } catch (err) { /* handle is best-effort */ }
                loadFile(files[0], handle && handle.kind === 'file' ? handle : null);
              }
              else if (e.dataTransfer.getData('text')) set({ md: e.dataTransfer.getData('text') });
            }} />
        ) : (
          <PreviewBoundary onBack={() => set({ editMode: 'edit' })}>
          <div className="preview">
            <p className="note">预览按写入 X 的效果显示：嵌套列表展平、四级以下标题为加粗段落、行内代码保留反引号</p>
            {md.trim()
              ? <div dangerouslySetInnerHTML={{ __html: previewHtml(result) }} />
              : <p style={{ color: 'var(--muted)' }}>暂无内容</p>}
          </div>
          </PreviewBoundary>
        )}
      </section>

      <section className="card">
        <div className="card-head">素材<span className="right">{displayImages.length} IMG</span></div>
        <div className="asset-row cover-row">
          <div className="cover-head">
            <div className="asset-chip">COVER</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="t">封面</div>
              <div className="d">{coverChoice && coverChoice.kind === 'none' ? '不用封面（导入时不上传封面）'
                : coverChoice && coverChoice.name ? '已选封面：' + coverChoice.name + '（导入时上传，裁剪框等你确认）'
                : coverAuto ? '默认首图作封面：' + ((displayImages[0] && (displayImages[0].name || displayImages[0].src.split('/').pop())) || '暂无图片') + '（找不到入口跳过不报错，正文不重复）'
                : '自动封面已关（设置→03 可开），点右侧选择封面'}</div>
            </div>
            <div className="right"><button type="button" className="pill-btn" onClick={() => setCoverOpen(true)}>选择封面</button></div>
          </div>
          {coverOpen && (
            <div className="cover-dialog-backdrop" onClick={() => setCoverOpen(false)}>
            <div className="cover-dialog" role="dialog" aria-modal="true" aria-label="选择封面" onClick={(e) => e.stopPropagation()}>
              <div className="cover-dialog-head"><span>选择封面</span><button type="button" className="pill-btn" onClick={() => setCoverOpen(false)}>关闭</button></div>
            <div className="cover-options">
              <div className="cover-group">已上传 / 已匹配的图片（{displayImages.length} 张）</div>
              <button type="button" className={'cover-option' + (!coverChoice ? ' on' : '')} onClick={() => { set({ coverChoice: null }); toast('封面：默认首图'); }}>
                {coverThumb(displayImages[0])
                  ? <img className="cover-thumb" src={coverThumb(displayImages[0])} alt="" />
                  : <span className="cover-thumb cover-thumb-empty">图</span>}
                <span className="src">默认首图{displayImages[0] ? ' · ' + (displayImages[0].name || displayImages[0].src.split('/').pop()) : ''}</span>
                <CoverMark on={!coverChoice} />
              </button>
              {displayImages.map((im, i) => {
                const name = im.name || im.src.split('/').pop();
                const matched = im.imgKind !== 'local' || !!findLocalImage(im.src);
                const on = !!(coverChoice && coverChoice.kind === 'image' && coverChoice.src === im.src);
                const thumb = coverThumb(im);
                return (
                  <button type="button" key={'cover-' + i} className={'cover-option' + (on ? ' on' : '')} disabled={!matched}
                    title={matched ? '选这张作封面' : '先连接图片文件夹匹配这张图'}
                    onClick={() => { set({ coverChoice: { kind: 'image', src: im.src, name } }); toast('封面已选：' + name); }}>
                    {thumb ? <img className="cover-thumb" src={thumb} alt="" /> : <span className="cover-thumb cover-thumb-empty">图</span>}
                    <span className="src">{name}</span>
                    <Badge kind={matched ? 'ok' : 'warn'}>{matched ? '已匹配' : '待文件夹'}</Badge>
                    <CoverMark on={on} />
                  </button>
                );
              })}
              <div className="cover-group">单独选择</div>
              <button type="button" className={'cover-option' + (coverChoice && coverChoice.kind === 'file' ? ' on' : '')} onClick={() => coverFileRef.current && coverFileRef.current.click()}>
                {coverChoice && coverChoice.kind === 'file' && coverChoice.dataUrl
                  ? <img className="cover-thumb" src={coverChoice.dataUrl} alt="" />
                  : <span className="cover-thumb cover-thumb-empty">＋</span>}
                <span className="src">选本地文件作封面{coverChoice && coverChoice.kind === 'file' ? ' · ' + coverChoice.name : ''}</span>
                <CoverMark on={!!(coverChoice && coverChoice.kind === 'file')} />
              </button>
              <input ref={coverFileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => {
                const f = e.target.files && e.target.files[0]; e.target.value = '';
                if (!f) return;
                const rd = new FileReader();
                rd.onload = () => { set({ coverChoice: { kind: 'file', name: f.name, dataUrl: String(rd.result) } }); toast('封面已选本地文件：' + f.name); };
                rd.onerror = () => toast('读取封面文件失败');
                rd.readAsDataURL(f);
              }} />
              <button type="button" className={'cover-option' + (coverChoice && coverChoice.kind === 'none' ? ' on' : '')} onClick={() => { set({ coverChoice: { kind: 'none' } }); toast('封面：不用封面'); }}>
                <span className="cover-thumb cover-thumb-empty">×</span>
                <span className="src">不用封面</span>
                <CoverMark on={!!(coverChoice && coverChoice.kind === 'none')} />
              </button>
            </div>
            </div>
            </div>
          )}
        </div>
        <div className="asset-row">
          <div className="asset-chip">DIR</div>
          <div style={{ minWidth: 0 }}>
            <div className="t">本篇图片文件夹</div>
            <div className="d">{localImages.length && matchedCount < localImages.length && neededFolders.length
              ? (folderRestore
                ? '已记住文件夹 ' + folderRestore.name + '，点「恢复」免重新选择'
                : '需要连接文件夹：' + neededFolders.map((n) => n.name).join('、') + ' · ' + (localImages.length - matchedCount) + ' 张待匹配'
                  + (mdFileName ? '（点连接将打开 ' + mdFileName + ' 所在目录）' : '（导入 .md 文件后可定位到其目录）'))
              : folderName ? folderName + ' · 已登记 ' + localImageCount() + ' 张 · 匹配 ' + matchedCount + '/' + localImages.length
              : mdFileHint ? 'Markdown 所在文件夹：' + mdFileHint + ' · 本地图片需连接该文件夹'
              : '未连接 · 本地图片需连接文件夹或拖入图片'}</div>
          </div>
          <div className="right"><button className="pill-btn" onClick={connectFolder}>{folderRestore ? '恢复' : folderName ? '更换' : '连接'}</button></div>
          <input ref={dirRef} type="file" webkitdirectory="" multiple hidden onChange={(e) => {
            const n = registerFileList(e.target.files);
            const first = e.target.files[0];
            const folder = first && first.webkitRelativePath ? first.webkitRelativePath.split('/')[0] : '已选文件夹';
            set({ folderName: folder, localTick: useStore.getState().localTick + 1 });
            toast('已连接文件夹 ' + folder + '，登记 ' + n + ' 张图片');
          }} />
        </div>
        {displayImages.map((im, i) => {
          const matched = im.imgKind !== 'local' || !!findLocalImage(im.src);
          return (
            <div className="img-row" key={i}>
              <span className="dot" /><span className="src">{im.src}</span>
              <Badge>{im.imgKind === 'remote' ? '远程' : im.imgKind === 'data' ? 'dataURI' : '本地'}</Badge>
              <Badge kind={matched ? 'ok' : 'warn'}>{matched ? (im.imgKind === 'local' ? '已匹配' : '就绪') : '待文件夹'}</Badge>
            </div>
          );
        })}
      </section>

      <section className="card">
        <button className="card-head cap-head" onClick={() => set({ capOpen: !capOpen })}>
          能力映射<span className="summary">{summary} {capOpen ? '▴' : '▾'}</span>
        </button>
        {capOpen && (grouped.length
          ? <VirtualRows items={grouped} rowHeight={38} maxHeight={450} render={(it) => <CapRow item={it} />} />
          : <div className="empty">没有检测到特殊元素，普通段落会直接写入。</div>)}
      </section>

      <PrecheckCard probe={probe} />
      <ReportCard />
    </main>
  );
}

function PrecheckCard({ probe }) {
  const precheck = useStore((s) => s.precheck);
  const set = useStore((s) => s.set);
  if (!precheck) return null;
  const st = precheck.structure || {};
  const rows = [
    ['目标页面', precheck.inArticles, (precheck.path || '').replace('/compose/articles/edit/', 'x.com 文章编辑页 #')],
    ['编辑器结构', st.ok, st.ok ? '已知 Lexical 结构' : '结构不符，X 可能改版（导入会停止）'],
    ['标题/正文定位', precheck.titleFound && precheck.bodyFound, (precheck.titleFound ? '标题✓ ' : '标题✗ ') + (precheck.bodyFound ? '正文✓' : '正文✗')],
    ['图片通道', (st.bodyInputs || 0) >= 1, '正文媒体 input ' + (st.bodyInputs || 0) + ' 个 · 封面 input ' + (st.coverInputs || 0) + ' 个'],
    ['已有内容', true, precheck.existing ? (precheck.existing.textLen + ' 字 · ' + precheck.existing.imgCount + ' 图（导入时全删）') : '-'],
    ['格式能力', st.ok, '富文本 paste（标题/粗体/链接/列表/引用）'],
  ];
  return (
    <section className="card" id="mf-precheck-card">
      <div className="card-head">预检结果<button className="close-x" onClick={() => set({ precheck: null })}>×</button></div>
      {rows.map(([label, ok, right]) => (
        <div className="check-row" key={label}>
          <span className={'tick' + (ok ? '' : ' bad')}>{ok ? '✓' : '!'}</span><span className="lbl">{label}</span>
          <span className="right">{right}</span>
        </div>
      ))}
      {precheck.hint && <div className="check-row" style={{ color: 'var(--muted)', fontSize: 11.5, whiteSpace: 'normal', lineHeight: 1.55 }}>{precheck.hint}</div>}
    </section>
  );
}

const LOG_COLORS = { DEBUG: '#8a8474', INFO: '#1d9bf0', WARN: '#b7791f', ERROR: '#d92d20' };
function LogViewer() {
  const lastLog = useStore((s) => s.lastLog);
  const set = useStore((s) => s.set);
  const toast = useToast();
  const settingLevel = useStore((s) => s.logLevel);
  const [filter, setFilter] = useState(settingLevel || 'ERROR');
  React.useEffect(() => { setFilter(settingLevel || 'ERROR'); }, [settingLevel]);
  if (!lastLog || !lastLog.length) return null;
  const levelOf = (line) => (line.match(/\[(DEBUG|INFO|WARN|ERROR)\]/) || [])[1] || 'INFO';
  const shown = lastLog.filter((l) => filter === 'ALL' ? true
    : filter === 'WARN_ERROR' ? ['WARN', 'ERROR'].includes(levelOf(l))
    : levelOf(l) === filter);
  const download = () => {
    const blob = new Blob([lastLog.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'md2x-articles-' + new Date().toISOString().replace(/[:.]/g, '-') + '.log';
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <div className="log-box">
      <div className="log-head">
        <span className="t">导入日志</span>
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="ALL">全部</option><option value="DEBUG">DEBUG</option>
          <option value="INFO">INFO</option><option value="WARN">WARN</option>
          <option value="ERROR">ERROR</option><option value="WARN_ERROR">仅警告+错误</option>
        </select>
        <button className="text-btn" onClick={async () => toast(await S().copyText(lastLog.join('\n')) ? '日志已复制' : '复制被拒，请下载日志')}>复制日志</button>
        <button className="text-btn" onClick={download}>下载 .log</button>
        <button className="text-btn" onClick={() => { if (confirm('清理最近一次导入日志？')) set({ lastLog: [] }); }}>清理日志</button>
      </div>
      <div className="log-lines">
        {shown.map((l, i) => <div key={i} style={{ color: LOG_COLORS[levelOf(l)] }}>{l}</div>)}
        {!shown.length && <div style={{ color: 'var(--muted)' }}>该级别暂无日志</div>}
      </div>
    </div>
  );
}

function ReportCard() {
  const report = useStore((s) => s.report);
  const set = useStore((s) => s.set);
  const toast = useToast();
  const retryInFlight = useRef(false);
  const retryImage = useCallback(async (item, idx) => {
    if (retryInFlight.current) return; /* double click must not send twice */
    retryInFlight.current = true;
    try { await retryImageOnce(item, idx); } finally { retryInFlight.current = false; }
  }, []);
  const retryImageOnce = useCallback(async (item, idx) => {
    const { lastSegments, captionOn, uploadIntervalMin, uploadIntervalMax } = useStore.getState();
    const seg = lastSegments && lastSegments[item.segIndex];
    if (!seg) { toast('找不到这张图的数据，请重新导入全文'); return; }
    toast('正在重新上传 ' + (seg.name || '') + '…');
    const res = await S().askXPage('import', { importId: (crypto.randomUUID ? crypto.randomUUID() : 'reup-' + Date.now()), title: '', segments: [seg], reupload: true, captionOn, uploadIntervalMinMs: uploadIntervalMin * 1000, uploadIntervalMaxMs: uploadIntervalMax * 1000 });
    const items = [...useStore.getState().report.items];
    const imgItem = res && res.report && res.report.find((x) => x.kind === 'image');
    if (res && res.ok && imgItem) {
      items[idx] = { ...imgItem, segIndex: item.segIndex, detail: imgItem.detail + '（重试成功；如正文留有占位行请手动删除）' };
      toast('重新上传成功：' + (seg.name || ''));
    } else {
      items[idx] = { ...item, detail: item.detail + '；重试仍失败：' + ((res && res.error) || (res && res.report && res.report[0] && res.report[0].detail) || '未知') };
      toast('重新上传仍失败，见报告详情');
    }
    set({ report: { ...useStore.getState().report, items }, lastLog: (res && res.log) || useStore.getState().lastLog });
  }, [set, toast]);
  if (!report) return null;
  const c = { success: 0, degraded: 0, failed: 0 };
  report.items.forEach((i) => { if (c[i.status] != null) c[i.status]++; });
  return (
    <section className="card">
      <div className={'card-head report-head' + (report.ok ? '' : ' fail')}>
        <span>ⓘ</span><span className="t">{report.ok ? '导入完成' : '导入未完成'}</span>
        <span className="summary" style={{ marginLeft: 'auto' }}>{c.success} 成功 · {c.degraded} 降级 · {c.failed} 失败</span>
        <button className="text-btn" onClick={async () => {
          const text = report.items.map((i) => '[' + i.status + '] ' + i.label + '：' + i.detail).join('\n');
          const ok = await S().copyText(text);
          toast(ok ? '报告已复制' : '复制被拒：点开每行详情手动复制，或去设置复制诊断');
        }}>复制</button>
        <button className="close-x" onClick={() => set({ report: null })}>×</button>
      </div>
      <VirtualRows items={report.items} rowHeight={38} maxHeight={380} render={(it, idx) => (
        <div>
          <CapRow item={it} />
          {it.kind === 'image' && it.status === 'failed' && it.segIndex != null && (
            <div style={{ padding: '0 12px 10px 30px' }}>
              <button className="pill-btn" onClick={() => retryImage(it, idx)}>重新上传这张</button>
            </div>
          )}
        </div>
      )} />
      <LogViewer />
    </section>
  );
}

/* ---------- History view ---------- */
const HistoryRow = memo(function HistoryRow({ entry, onLoad, onCopy, onRemove }) {
  const counts = useMemo(() => {
    const r = window.Md2xMD.convert(entry.md, {});
    return {
      ok: r.items.filter((i) => i.status === 'native').length,
      deg: r.items.filter((i) => i.status === 'degraded').length,
      img: r.segments.filter((s) => s.type === 'image').length,
    };
  }, [entry.md]);
  return (
    <div className="hist-row">
      <div className="hist-chip">MD</div>
      <div style={{ minWidth: 0 }}>
        <div className="t">{entry.title || '未命名'}</div>
        <div className="d">{S().fmtDateTime(entry.at)} · ✓{counts.ok} · ~{counts.deg}{counts.img ? ' · ▣' + counts.img : ''}</div>
      </div>
      <div className="acts">
        <button className="pill-btn" onClick={() => onLoad(entry)}>载入</button>
        <button className="text-btn" onClick={() => onCopy(entry)}>复制</button>
        <button className="text-btn" onClick={() => onRemove(entry.at)}>×</button>
      </div>
    </div>
  );
});

export function HistoryView({ hist }) {
  const search = useStore((s) => s.search);
  const set = useStore((s) => s.set);
  const toast = useToast();
  const onLoad = useCallback((e) => { set({ md: e.md, view: 'draft', editMode: 'edit' }); toast('已载入草稿'); }, [set, toast]);
  const onCopy = useCallback(async (e) => { const ok = await S().copyText(e.md); toast(ok ? 'Markdown 已复制' : '复制被浏览器拒绝，请载入后手动全选复制'); }, [toast]);
  return (
    <main>
      <div className="hist-head">
        <h2>导入记录</h2><span className="n">{String(hist.history.length).padStart(2, '0')}</span>
        <button className="clear" onClick={() => { if (confirm('清空全部导入记录？')) hist.clear(); }}>清空全部</button>
      </div>
      <input className="search" placeholder="搜索标题或正文…" value={search} onChange={(e) => set({ search: e.target.value })} />
      {hist.filtered.length
        ? <VirtualRows items={hist.filtered} rowHeight={60} maxHeight={560}
            render={(e) => <HistoryRow entry={e} onLoad={onLoad} onCopy={onCopy} onRemove={hist.remove} />} />
        : <div className="empty">{hist.history.length ? '没有匹配的记录' : '暂无导入记录，导入成功后会出现在这里'}</div>}
    </main>
  );
}

/* ---------- Settings view: RHF + Zod validated form, theme cards, accordion groups ---------- */
const settingsSchema = z.object({
  lang: z.enum(['zh', 'en']),
  appearance: z.enum(['light', 'dark']),
  fontSize: z.enum(['sm', 'md', 'lg']),
  wrap: z.boolean(),
  h1Title: z.boolean(),
  coverAuto: z.boolean(),
  coverKeepInBody: z.boolean(),
  captionOn: z.boolean(),
  tableToImage: z.boolean(),
  autoFolderMatch: z.boolean(),
  uploadIntervalMin: z.number().min(1).max(30),
  textSpeed: z.enum(['slow', 'normal', 'fast']).optional(),
  uploadIntervalMax: z.number().min(0).max(60),
  verboseLog: z.boolean(),
  logLevel: z.enum(['DEBUG', 'INFO', 'WARN', 'ERROR']),
});
const THEMES = [['minimal', '极简'], ['console', '控制台'], ['paper', '纸感'], ['glass', '玻璃']];

export function SettingsView({ hist, probe, reprobe }) {
  const state = useStore();
  const set = useStore((s) => s.set);
  const toast = useToast();
  const [open, setOpen] = useState(demoView() === 'settings-media' ? '05' : '01');
  const form = useForm({
    resolver: zodResolver(settingsSchema),
    values: { lang: state.lang, appearance: state.appearance, fontSize: state.fontSize, wrap: state.wrap, h1Title: state.h1Title, coverAuto: state.coverAuto, coverKeepInBody: state.coverKeepInBody, captionOn: state.captionOn, tableToImage: state.tableToImage, autoFolderMatch: state.autoFolderMatch, uploadIntervalMin: state.uploadIntervalMin, uploadIntervalMax: state.uploadIntervalMax, textSpeed: state.textSpeed || 'slow', verboseLog: state.verboseLog, logLevel: state.logLevel },
  });
  const apply = useCallback((patch) => {
    if (patch.uploadIntervalMin != null && patch.uploadIntervalMin > form.getValues().uploadIntervalMax) patch.uploadIntervalMax = patch.uploadIntervalMin;
    if (patch.uploadIntervalMax != null && patch.uploadIntervalMax < form.getValues().uploadIntervalMin) patch.uploadIntervalMin = patch.uploadIntervalMax;
    const next = { ...form.getValues(), ...patch };
    const parsed = settingsSchema.safeParse(next);
    if (!parsed.success) { toast('设置值不合法，已忽略'); return; }
    Object.entries(patch).forEach(([k, v]) => form.setValue(k, v));
    set(patch);
  }, [form, set, toast]);

  const [diagText, setDiagText] = useState('');
  const copyDiag = useCallback(async () => {
    const r = await S().askXPage('probe');
    const text = 'md2x-articles 诊断报告 v1.0.0\n' + JSON.stringify(r, null, 2);
    setDiagText(text);
    const ok = await S().copyText(text);
    toast(ok ? '诊断报告已复制，直接粘贴回聊天里即可' : '自动复制被拒：下方文本框已显示全文，长按/全选手动复制');
  }, [toast]);

  const groups = [
    ['01', '界面', 4, <>
      <SettingRow title="语言" desc="侧边栏界面语言。">
        <select className="select" value={state.lang} onChange={(e) => apply({ lang: e.target.value })}>
          <option value="zh">中文</option><option value="en">English</option>
        </select></SettingRow>
      <SettingRow title="外观" desc="浅色/暗色：「控制台」固定暗色、「纸感」固定浅色。">
        <select className="select" value={state.appearance} onChange={(e) => apply({ appearance: e.target.value })}>
          <option value="light">浅色</option><option value="dark">暗色</option>
        </select></SettingRow>
      <SettingRow title="编辑框字号" desc="Markdown 编辑框文字大小。">
        <select className="select" value={state.fontSize} onChange={(e) => apply({ fontSize: e.target.value })}>
          <option value="sm">小</option><option value="md">中</option><option value="lg">大</option>
        </select></SettingRow>
      <SettingRow title="自动换行" desc="编辑框内长行自动换行。">
        <Toggle on={state.wrap} onChange={(v) => apply({ wrap: v })} /></SettingRow>
    </>],
    ['02', '导入行为', 3, <>
      <SettingRow title="导入时全删已有内容" desc="编辑器里已有正文/图片时，导入会先全部删除、验证为空再写入，不叠加、不弹窗选择。删不干净会停下报错并记录残留。想保留旧内容请先新建草稿。" />
      <SettingRow title="永不自动发布" desc="只写入编辑器，发布按钮永远留给你。" >
        <Toggle on disabled onChange={() => {}} /></SettingRow>
      <SettingRow title="使用说明" desc="图片串行上传，间隔可在设置中调整（默认 1–6 秒随机）；正文分段写入，间隔同样可调。只操作你已打开的编辑页，不自动发布，裁剪确认由你自己点。页面出现平台提示时队列会停下，请按页面提示手动处理。" />
    </>],
    ['03', '标题与封面', 3, <>
      <SettingRow title="首个 H1 作标题" desc="frontmatter title 优先，其次正文首个 H1。">
        <Toggle on={state.h1Title} onChange={(v) => apply({ h1Title: v })} /></SettingRow>
      <SettingRow title="自动设置封面" desc="用 Markdown 首图作封面，精确定位标题上方封面入口上传，裁剪框等你确认；找不到入口跳过不报错，图回退正文。">
        <Toggle on={state.coverAuto} onChange={(v) => apply({ coverAuto: v })} /></SettingRow>
      <SettingRow title="封面图正文保留" desc="关：封面图只作封面，正文不再重复插入；开：正文里也保留同一张。">
        <Toggle on={state.coverKeepInBody} onChange={(v) => apply({ coverKeepInBody: v })} /></SettingRow>
    </>],
    ['04', '内容转换', 1, <>
      <SettingRow title="降级策略" desc="代码块/表格/LaTeX/分割线在粘贴通道降级为可读文本，能力映射逐项标注，不静默丢失。" />
    </>],
    ['05', '图片与媒体', 8, <>
      <SettingRow title="图片说明文字" desc="图片 alt（如「封面」）写在图片下方一行；为空或纯文件名时不写。">
        <Toggle on={state.captionOn} onChange={(v) => apply({ captionOn: v })} /></SettingRow>
      <SettingRow title="表格转图片" desc="Markdown 表格渲染成深色高对比 PNG 粘贴；关时降级为文本表格。">
        <Toggle on={state.tableToImage} onChange={(v) => apply({ tableToImage: v })} /></SettingRow>
      <SettingRow title="上传间隔（随机）" desc="图片严格串行上传，一张完全结束才下一张；每张间隔在范围内均匀随机（默认1–6秒均匀随机，每段概率均等），防频率过高。重试间隔随机递增。">
        <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <select className="select" value={state.uploadIntervalMin} onChange={(e) => apply({ uploadIntervalMin: Number(e.target.value) })}>
            {[1, 1.5, 2, 3, 4].map((v) => <option key={v} value={v}>{v}秒</option>)}
          </select>–
          <select className="select" value={state.uploadIntervalMax} onChange={(e) => apply({ uploadIntervalMax: Number(e.target.value) })}>
            {[3, 4, 5, 6, 8, 10].map((v) => <option key={v} value={v}>{v}秒</option>)}
          </select>
        </span></SettingRow>
      <SettingRow title="正文输入速度" desc="正文段落之间随机间隔，慢速默认0.8–2.5秒，不瞬间灌入；格式走富文本 paste 保留标题/粗体/链接。">
        <select className="select" value={state.textSpeed || 'slow'} onChange={(e) => apply({ textSpeed: e.target.value })}>
          <option value="slow">慢速 0.8–2.5秒</option><option value="normal">正常 0.4–1.2秒</option><option value="fast">快速 0.15–0.5秒</option>
        </select></SettingRow>
      <SettingRow title="按 Markdown 路径自动匹配文件夹" desc="从图片相对路径识别文件夹（如 images/01.jpg），记住授权后自动连接。选择文件夹时默认打开上次记住的文件夹、或导入的 .md 所在目录，不再从默认位置找起。首次必须点一次授权，浏览器不允许静默读取本地文件夹。">
        <Toggle on={state.autoFolderMatch} onChange={(v) => apply({ autoFolderMatch: v })} /></SettingRow>
      <SettingRow title="默认图片文件夹" desc={state.defaultFolderName ? '当前：' + state.defaultFolderName + '，打开侧边栏时自动登记。' : '未设置。选一次后记住，之后自动登记。'}>
        <button className="pill-btn" onClick={async () => {
          try {
            const r = await pickImageFolder({ isDefault: true });
            set({ defaultFolderName: r.folder, folderName: r.folder, rememberedFolders: await listRememberedFolders(), localTick: useStore.getState().localTick + 1 });
            toast('默认图片文件夹已设为 ' + r.folder + '，登记 ' + r.count + ' 张');
          } catch (e) { if (!e || e.name !== 'AbortError') toast('此浏览器不支持文件夹授权，请在素材区连接或拖入图片'); }
        }}>{state.defaultFolderName ? '更换' : '选择'}</button></SettingRow>
      <SettingRow title="已记住的文件夹" desc={state.rememberedFolders.length
        ? state.rememberedFolders.map((f) => f.name).join('、') + '。权限回落时在素材区点「恢复」一键重授权。'
        : '暂无。在素材区连接一次文件夹后会记住，下次同名文件夹自动匹配。'}>
        {state.rememberedFolders.length > 0 && (
          <button className="pill-btn" onClick={async () => {
            await clearRememberedFolders();
            set({ rememberedFolders: [], defaultFolderName: '', folderRestore: null });
            toast('已清除记住的文件夹');
          }}>清除</button>)}</SettingRow>
      <SettingRow title="本地图片文件夹" desc="在待发布页素材区「连接」授权读取，按相对路径/文件名匹配；也可拖入图片文件。文件夹选择框默认定位到上次记住的文件夹或 .md 所在目录。" />
      <SettingRow title="图片压缩" desc="未接入。">
        <Toggle on={false} disabled onChange={() => {}} /></SettingRow>
    </>],
    ['06', '成功反馈', 3, <>
      <SettingRow title="导入报告" desc="导入后逐项列出成功/降级/失败与实际写入通道。" />
      <SettingRow title="详细日志" desc="记录导入全程日志（时间/通道/间隔/确认等待/重试），不记录文章全文。报告区可筛选、复制、下载。">
        <Toggle on={state.verboseLog} onChange={(v) => apply({ verboseLog: v })} /></SettingRow>
      <SettingRow title="日志记录级别" desc="默认 ERROR（只显示错误）；改 WARN/INFO/DEBUG 看更多。内部保留完整日志，复制/下载包含全部级别。">
        <select className="select" value={state.logLevel} onChange={(e) => apply({ logLevel: e.target.value })}>
          <option value="DEBUG">DEBUG</option><option value="INFO">INFO</option>
          <option value="WARN">WARN</option><option value="ERROR">ERROR</option>
        </select></SettingRow>
    </>],
    ['07', '记录与数据', 6, <>
      <SettingRow title="导入记录" desc={'本机保存 ' + hist.history.length + ' 条，可搜索/载入/复制/重导。'}>
        <button className="pill-btn" onClick={() => { if (confirm('清理全部导入记录/历史？')) hist.clear(); }}>清理记录</button></SettingRow>
      <SettingRow title="草稿" desc="自动保存在本机浏览器，无遥测，不发送到任何服务器。" />
      <SettingRow title="清理日志" desc="清掉报告区最近一次导入日志。">
        <button className="pill-btn" onClick={() => { if (confirm('清理导入日志？')) { set({ lastLog: [] }); toast('日志已清理'); } }}>清理日志</button></SettingRow>
      <SettingRow title="清理图片文件夹句柄" desc="清掉已记住的图片文件夹授权，下次需重新连接。">
        <button className="pill-btn" onClick={async () => {
          if (!confirm('清理已记住的图片文件夹句柄？')) return;
          await clearRememberedFolders();
          set({ rememberedFolders: [], defaultFolderName: '', folderRestore: null, folderName: '' });
          toast('文件夹句柄已清理');
        }}>清理句柄</button></SettingRow>
      <SettingRow title="清理插件缓存" desc="清报告/日志/预检等临时缓存；保留草稿与设置。">
        <button className="pill-btn" onClick={async () => {
          if (!confirm('清理插件本地缓存？草稿和设置保留。')) return;
          set({ report: null, lastLog: [], precheck: null, imgProgress: null, lastSegments: null });
          toast('缓存已清理（草稿/设置保留）');
        }}>清理缓存</button></SettingRow>
      <SettingRow title="恢复默认设置" desc="主题/间隔/日志等恢复默认；草稿与导入记录保留。">
        <button className="pill-btn" onClick={() => {
          if (!confirm('恢复默认设置？草稿与导入记录保留。')) return;
          const def = { theme: 'minimal', appearance: 'light', lang: 'zh', fontSize: 'md', wrap: true, h1Title: true, coverAuto: true, coverKeepInBody: false, captionOn: true, tableToImage: true, autoFolderMatch: true, uploadIntervalMin: 1, uploadIntervalMax: 6, textSpeed: 'slow', verboseLog: true, logLevel: 'ERROR' };
          Object.entries(def).forEach(([k, v]) => form.setValue(k, v));
          set(def); toast('已恢复默认设置');
        }}>恢复默认</button></SettingRow>
    </>],
    ['08', '快捷键', 1, <>
      <SettingRow title="导入到 X" desc="Ctrl/⌘ + Enter（在侧边栏任意位置）。" />
    </>],
    ['09', '高级', 2, <>
      <SettingRow title="诊断报告" desc="复制当前 X 页面结构诊断，回贴可继续修选择器/通道。">
        <button className="pill-btn" onClick={copyDiag}>复制诊断</button></SettingRow>
      <SettingRow title="重新检测编辑器" desc="状态灯每 8 秒自动重探，也可手动触发。">
        <button className="pill-btn" onClick={reprobe}>重探</button></SettingRow>
      {diagText && <div style={{ padding: '0 12px 12px' }}>
        <textarea className="diag-box" readOnly value={diagText} onFocus={(e) => e.target.select()} />
        <button className="pill-btn" style={{ marginTop: 8 }} onClick={async (e) => {
          const ta = e.currentTarget.parentElement.querySelector('textarea');
          ta.focus(); ta.select();
          const ok = await S().copyText(diagText);
          toast(ok ? '诊断报告已复制' : '已全选，请按 Ctrl/⌘+C 手动复制');
        }}>全选复制</button>
      </div>}
    </>],
  ];

  return (
    <main>
      <h2 className="set-title">界面主题</h2>
      <p className="set-desc">四套内置视觉主题，一键切换整体质感。</p>
      <div className="theme-grid">
        {THEMES.map(([k, label]) => (
          <button key={k} className={'theme-card' + (state.theme === k ? ' on' : '')} onClick={() => set({ theme: k })}>
            <div className={'swatch sw-' + k}><i /></div>{label}
          </button>
        ))}
      </div>
      {groups.map(([no, title, cnt, body]) => (
        <section className="card group" key={no}>
          <button className="group-head" onClick={() => setOpen(open === no ? '' : no)}>
            <span className="no">{no}</span>{title}
            <span className="cnt">{String(cnt).padStart(2, '0')}</span>
            <span className="chev">{open === no ? '▴' : '▾'}</span>
          </button>
          {open === no && body}
        </section>
      ))}
      <p className="version">MD2X-ARTICLES v1.0.0 · MD → X · LOCAL ONLY</p>
    </main>
  );
}
