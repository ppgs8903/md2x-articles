import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useStore } from './store.js';
import { neededImageFolders, restoreFoldersFor, restoreDefaultFolder, listRememberedFolders, findLocalImage, getLastMdFileHandle } from './localImages.js';

const S = () => window.Md2xShared;
export const isDemo = () => /demo=/.test(location.hash);
export const demoView = () => (location.hash.match(/demo=([\w-]+)/) || [])[1] || '';

/* Debounced value: preview/capability recompute + draft save don't run per keystroke. */
export function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* Draft: load once from storage, then auto-save debounced. */
export function useDraft() {
  const md = useStore((s) => s.md);
  const set = useStore((s) => s.set);
  const loaded = useRef(false);
  useEffect(() => {
    if (isDemo()) { loaded.current = true; return; }
    S().store.get('draft').then((d) => { if (d) set({ md: d }); loaded.current = true; });
  }, [set]);
  const debounced = useDebounced(md, 400);
  useEffect(() => {
    if (loaded.current && !isDemo()) S().store.set('draft', debounced);
  }, [debounced]);
  const saveNow = useCallback(async () => { await S().store.set('draft', useStore.getState().md); }, []);
  return { saveNow };
}

/* Theme/appearance/lang/font/wrap/h1: load prefs once, persist on change, apply to <html>. */
export function useTheme() {
  const { theme, appearance, lang, fontSize, wrap, h1Title, coverAuto, coverKeepInBody, captionOn, tableToImage, autoFolderMatch, defaultFolderName, uploadIntervalMin, uploadIntervalMax, textSpeed, verboseLog, logLevel } = useStore();
  const set = useStore((s) => s.set);
  const loaded = useRef(false);
  useEffect(() => {
    S().store.get('prefs').then((p) => { if (p) set(p); loaded.current = true; });
  }, [set]);
  const effectiveAppearance = theme === 'console' ? 'dark' : theme === 'paper' ? 'light' : appearance;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.appearance = effectiveAppearance;
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    if (loaded.current) S().store.set('prefs', { theme, appearance, lang, fontSize, wrap, h1Title, coverAuto, coverKeepInBody, captionOn, tableToImage, autoFolderMatch, defaultFolderName, uploadIntervalMin, uploadIntervalMax, textSpeed, verboseLog, logLevel });
  }, [theme, appearance, effectiveAppearance, lang, fontSize, wrap, h1Title, coverAuto, coverKeepInBody, captionOn, tableToImage, autoFolderMatch, defaultFolderName, uploadIntervalMin, uploadIntervalMax, textSpeed, verboseLog, logLevel]);
  return { effectiveAppearance };
}

/* Markdown conversion memoized on debounced text: big drafts don't reconvert per keystroke. */
export function useMarkdownConvert() {
  const md = useStore((s) => s.md);
  const h1Title = useStore((s) => s.h1Title);
  const debounced = useDebounced(md, 250);
  const result = useMemo(() => {
    try {
      return window.Md2xMD.convert(debounced, { h1AsTitle: h1Title });
    } catch (e) {
      /* Preview must show the error, not die silently / blank the panel. */
      console.error('md2x-articles convert failed', e);
      return { title: '', titleFrom: '', cover: '', segments: [], items: [],
        html: '<p>预览转换失败：' + String(e && e.message || e).replace(/</g, '&lt;') + '</p>',
        text: '', convertError: String(e && e.message || e) };
    }
  }, [debounced, h1Title]);
  const convertNow = useCallback(
    () => window.Md2xMD.convert(useStore.getState().md, { h1AsTitle: useStore.getState().h1Title }),
    [],
  );
  const images = useMemo(() => {
    const list = result.segments.filter((x) => x.type === 'image')
      .map((x) => ({ src: x.src, alt: x.alt, name: x.name, imgKind: x.imgKind }));
    const tables = result.segments.filter((x) => x.type === 'table').length;
    return { list, cover: result.cover, tables };
  }, [result]);
  const stats = useMemo(() => S().textStats(md), [md]);
  return { result, convertNow, images, stats };
}

/* Probe: TanStack Query polling (auto re-probe on tab/page change via interval + focus),
   cleanup handled by Query. Demo mode returns a fake ready probe for screenshots. */
export function useProbe() {
  const queryClient = useQueryClient();
  const q = useQuery({
    queryKey: ['probe'],
    queryFn: async () => {
      if (isDemo()) return { ok: true, bodyFound: true, draftDetected: true, titleFound: true, path: '/compose/articles/edit/1912345678901234567', editableCount: 2, hint: '已定位正文编辑区，可以导入' };
      return S().askXPage('probe');
    },
    refetchInterval: isDemo() ? false : 8000, /* 8s: deep DOM scan, don't hammer the page */
    refetchOnWindowFocus: true,
    retry: false,
  });
  const reprobe = useCallback(() => queryClient.invalidateQueries({ queryKey: ['probe'] }), [queryClient]);
  /* SPA navigation / tab switch: re-probe immediately instead of waiting for poll */
  useEffect(() => {
    if (isDemo() || typeof chrome === 'undefined' || !chrome.tabs) return undefined;
    const onUpdated = (tabId, info) => { if (info.url || info.status === 'complete') reprobe(); };
    const onActivated = () => reprobe();
    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onActivated.addListener(onActivated);
    return () => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onActivated.removeListener(onActivated);
    };
  }, [reprobe]);
  const probe = q.data && !q.data.error ? q.data : null;
  const dots = {
    editor: probe ? (probe.bodyFound ? 'green' : 'amber') : 'gray',
    draft: probe ? ((probe.structure && probe.structure.lexicalBody) ? 'green' : 'amber') : 'gray',
    upload: probe ? ((probe.structure && probe.structure.bodyInputs >= 1) ? 'green' : 'amber') : 'gray',
  };
  return { probe, error: q.data && q.data.error, fetching: q.isFetching, reprobe, dots };
}

/* Import as a mutation: pending/error state from TanStack Query. */
export function useImport() {
  const set = useStore((s) => s.set);
  return useMutation({
    retry: false, /* explicit: a retried import = duplicate send */
    mutationFn: async ({ title, segments, cover, coverFallbackToBody, captionOn, uploadIntervalMinMs, uploadIntervalMaxMs, textIntervalMinMs, textIntervalMaxMs, logLevel }) => {
      if (isDemo()) return { ok: true, channel: 'rich-paste', bodyTextLen: 476, report: [] };
      return S().askXPage('import', { importId: (crypto.randomUUID ? crypto.randomUUID() : 'imp-' + Date.now() + '-' + Math.random().toString(36).slice(2)), title, segments, cover, coverFallbackToBody, captionOn, uploadIntervalMinMs, uploadIntervalMaxMs, textIntervalMinMs, textIntervalMaxMs, logLevel: logLevel || 'INFO' });
    },
    onSuccess: (res) => {
      if (!res || !res.ok) {
        const items = (res && res.report && res.report.length) ? res.report : [];
        items.push({ label: '导入失败', status: 'failed', detail: ((res && res.error) || '未知错误') + ((res && res.next) ? ' 下一步：' + res.next : '') });
        set({ report: { ok: false, items }, lastLog: (res && res.log) || useStore.getState().lastLog, precheck: (res && res.probe) || undefined, view: 'draft' });
      }
    },
  });
}

/* History: load, add, remove, clear, search-filtered view (memoized). */
export function useHistory() {
  const history = useStore((s) => s.history);
  const search = useStore((s) => s.search);
  const set = useStore((s) => s.set);
  useEffect(() => {
    if (isDemo()) return;
    S().store.get('history').then((h) => set({ history: h || [] }));
  }, [set]);
  const persist = useCallback(async (h) => { set({ history: h }); await S().store.set('history', h); }, [set]);
  const add = useCallback(async (entry) => {
    const h = [entry, ...useStore.getState().history].slice(0, 50);
    await persist(h);
  }, [persist]);
  const remove = useCallback(async (at) => persist(useStore.getState().history.filter((e) => e.at !== at)), [persist]);
  const clear = useCallback(async () => persist([]), [persist]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return history;
    return history.filter((e) => (e.title + ' ' + e.md).toLowerCase().includes(q));
  }, [history, search]);
  return { history, filtered, add, remove, clear };
}

export function useToast() {
  const set = useStore((s) => s.set);
  const timer = useRef(null);
  const toast = useCallback((msg) => {
    set({ toast: msg });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => set({ toast: '' }), 2600);
  }, [set]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return toast;
}

/* Auto folder match: when Markdown references local image folders
   (images/01.jpg), silently re-register the remembered folder
   if permission is still granted; if permission fell back to prompt,
   surface a one-click 恢复 in the assets card instead of a picker. */
export function useAutoFolder(images) {
  const autoFolderMatch = useStore((s) => s.autoFolderMatch);
  const set = useStore((s) => s.set);
  const needed = useMemo(() => neededImageFolders(images ? images.list : []), [images]);
  const neededKey = needed.map((n) => n.dir).join('|');
  useEffect(() => {
    if (isDemo()) return undefined;
    let cancelled = false;
    (async () => {
      const remembered = await listRememberedFolders();
      if (!cancelled) set({ rememberedFolders: remembered });
      const mdHandle = await getLastMdFileHandle();
      if (!cancelled && mdHandle) set({ mdFileName: mdHandle.name });
      const def = await restoreDefaultFolder();
      if (!cancelled && def && def.status === 'connected' && def.count) {
        set({ folderName: useStore.getState().folderName || def.name, localTick: useStore.getState().localTick + 1 });
      }
      if (!autoFolderMatch || !needed.length) return;
      const unmatched = needed.filter((n) => !(images.list || []).some(
        (im) => im.imgKind === 'local' && im.src.toLowerCase().startsWith(n.dir.toLowerCase() + '/') && findLocalImage(im.src)));
      if (!unmatched.length) { if (!cancelled) set({ folderRestore: null }); return; }
      const results = await restoreFoldersFor(unmatched);
      if (cancelled) return;
      const connected = results.find((r) => r.status === 'connected');
      const restore = results.find((r) => r.status === 'needs-restore');
      if (connected) {
        set({ folderName: connected.name, folderRestore: null, localTick: useStore.getState().localTick + 1 });
      } else if (restore) {
        set({ folderRestore: { dir: restore.dir, name: restore.name } });
      }
    })().catch(() => { /* folder memory is best-effort */ });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neededKey, autoFolderMatch, set]);
  return { needed };
}
