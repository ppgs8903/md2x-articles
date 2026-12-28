import React, { memo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useStore } from './store.js';

export const Badge = memo(function Badge({ kind, children }) {
  return <span className={'badge ' + (kind || '')}>{children}</span>;
});

export const CapRow = memo(function CapRow({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className={'cap-row' + (open ? ' open' : '')} onClick={() => setOpen(!open)} title="点击展开/收起详情">
      <span className={'sq ' + item.status} />
      <span className="label">{item.label}</span>
      {item.count > 1 && <span className="count">×{item.count}</span>}
      <span className="detail">{item.detail}</span>
      <span className="chev">{open ? '▴' : '▾'}</span>
    </button>
  );
});

/* TanStack Virtual list for long lists; short lists render plain so
   expandable detail rows can grow naturally instead of being clipped. */
export function VirtualRows({ items, rowHeight, maxHeight, render }) {
  const parentRef = useRef(null);
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 6,
  });
  if (items.length <= 40) {
    return <div className="cap-scroll" style={{ maxHeight, overflowY: 'auto' }}>
      {items.map((it, i) => <div key={i}>{render(it, i)}</div>)}
    </div>;
  }
  const height = Math.min(items.length * rowHeight, maxHeight);
  return (
    <div ref={parentRef} className="cap-scroll" style={{ height }}>
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((vi) => (
          <div key={vi.key} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: vi.size, transform: `translateY(${vi.start}px)` }}>
            {render(items[vi.index], vi.index)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopBar() {
  const lang = useStore((s) => s.lang);
  const appearance = useStore((s) => s.appearance);
  const theme = useStore((s) => s.theme);
  const set = useStore((s) => s.set);
  const dark = theme === 'console' || (theme !== 'paper' && appearance === 'dark');
  return (
    <header className="topbar">
      <div className="logo"><img src="icons/icon48.png" alt="md2x-articles" width="34" height="34" /></div>
      <div className="brand">
        <h1>md2x-articles</h1>
        <p>MARKDOWN → X 文章</p>
      </div>
      <div className="top-actions">
        <div className="lang-seg">
          <button className={lang === 'zh' ? 'on' : ''} onClick={() => set({ lang: 'zh' })}>中</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => set({ lang: 'en' })}>EN</button>
        </div>
        <button className="icon-btn" title="明暗切换" onClick={() => set({ appearance: dark ? 'light' : 'dark' })}>
          {dark ? '☀' : '☾'}
        </button>
      </div>
    </header>
  );
}

export function StatusBar({ probe, error, dots, fetching, reprobe }) {
  const path = probe && probe.path
    ? (probe.pageKind === 'list' ? 'Articles 列表 · 请点 Write' : '编辑页 ' + probe.path.replace('/compose/articles/edit/', '#'))
    : error ? '连接失败 · 点 ⟳ 重探' : '未连接 X 编辑页';
  return (
    <div className="statusbar">
      <span className="item"><span className={'dot ' + dots.editor} />编辑器</span>
      <span className="item"><span className={'dot ' + dots.draft} />Lexical 结构</span>
      <span className="item"><span className={'dot ' + dots.upload} />上传通道</span>
      <span className="path" title={error || (probe && probe.hint) || path}>{path}</span>
      <button className={'refresh' + (fetching ? ' spin' : '')} title="重新检测" onClick={reprobe}>⟳</button>
    </div>
  );
}

export function Tabs() {
  const view = useStore((s) => s.view);
  const lang = useStore((s) => s.lang);
  const set = useStore((s) => s.set);
  const tabs = lang === 'en'
    ? [['draft', 'Draft'], ['history', 'History'], ['settings', 'Settings']]
    : [['draft', '待发布'], ['history', '记录'], ['settings', '设置']];
  return (
    <nav className="tabs">
      {tabs.map(([k, label]) => (
        <button key={k} className={view === k ? 'on' : ''} onClick={() => set({ view: k })}>{label}</button>
      ))}
    </nav>
  );
}

export const Toggle = memo(function Toggle({ on, onChange, disabled }) {
  return <button type="button" className={'toggle' + (on ? ' on' : '')} disabled={disabled} onClick={() => onChange(!on)} aria-pressed={on} />;
});

export function SettingRow({ title, desc, children }) {
  return (
    <div className="set-row">
      <div><div className="t">{title}</div>{desc && <div className="d">{desc}</div>}</div>
      <div className="ctl">{children}</div>
    </div>
  );
}
