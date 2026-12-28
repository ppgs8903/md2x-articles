/* md2x-articles - Markdown -> X Articles payload converter.
   Zero dependencies. Works in browser (window.Md2xMD) and Node (module.exports). */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Md2xMD = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const shared = (typeof self !== 'undefined' && self.Md2xShared) ||
    (typeof require !== 'undefined' ? (() => { try { return require('./shared.js'); } catch (e) { return null; } })() : null);
  const esc = shared ? shared.esc : (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const stripMd = (s) => String(s)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2').replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1').replace(/`([^`]*)`/g, '$1').trim();

  function inline(src, notes) {
    const codes = [];
    let s = String(src).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0001' + (codes.length - 1) + '\u0002'; });
    s = esc(s);
    // inline image -> readable placeholder (X paste channel cannot carry it inline)
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, alt, url) => {
      if (notes) notes.push({ kind: 'image-inline', label: '行内图片', status: 'degraded', detail: '行内图片无法随粘贴写入，已保留占位：' + (alt || url) });
      return '[图片: ' + (alt || url) + ']';
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) => {
      const href = url.replace(/&amp;/g, '&');
      if (/^(javascript|data|vbscript):/i.test(href)) return text;
      const abs = href.startsWith('/') ? 'https://x.com' + href : href;
      return '<a href="' + esc(abs) + '">' + text + '</a>';
    });
    /* bare URLs / www. autolink (not already inside an href) */
    s = s.replace(/(?<![\w/="'>.-])((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?，。；：！？）】])/g,
      (url) => '<a href="' + (url.startsWith('www.') ? 'https://' + url : url) + '">' + url + '</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>').replace(/(^|[^_])_([^_\n]+)_/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/\u0001(\d+)\u0002/g, (_, i) => '`' + esc(codes[+i]) + '`');
    return s;
  }
  const plainInline = (s) => stripMd(s);

  function parseFrontmatter(md) {
    const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!m) return { meta: {}, body: md };
    const meta = {};
    m[1].split(/\r?\n/).forEach((line) => {
      const kv = line.match(/^([\w-]+)\s*:\s*(.+)$/);
      if (kv) meta[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, '');
    });
    return { meta, body: md.slice(m[0].length) };
  }

  function convert(md, opts) {
    opts = Object.assign({ h1AsTitle: true }, opts || {});
    const { meta, body } = parseFrontmatter(String(md || '').replace(/\r\n/g, '\n'));
    const lines = body.split('\n');
    const items = [];           // capability mapping / report seeds
    const segments = [];        // {type:'html',html,text} | {type:'image',src,alt}
    let htmlBuf = [], textBuf = [];
    let title = meta.title || '';
    let titleFrom = title ? 'frontmatter' : '';
    const flush = () => {
      if (htmlBuf.length) segments.push({ type: 'html', html: htmlBuf.join('\n'), text: textBuf.join('\n') });
      htmlBuf = []; textBuf = [];
    };
    /* One block per segment: smaller write units = per-paragraph snapshot
       dedupe + strict original order with images in the same queue.
       (Previously all blocks between two images were one big segment;
       a mis-detected paste re-wrote the whole chunk -> duplicated sections.) */
    const push = (html, text) => { htmlBuf.push(html); textBuf.push(text); flush(); };
    const addItem = (kind, label, status, detail) => items.push({ kind, label, status, detail });
    const imgName = (src) => decodeURIComponent(String(src).split(/[?#]/)[0].split('/').pop() || src);
    const imgKind = (src) => /^data:image\//.test(src) ? 'data' : /^https?:\/\//.test(src) ? 'remote' : 'local';
    function pushImage(src, alt) {
      flush();
      const kind = imgKind(src);
      segments.push({ type: 'image', src, alt: alt || '', name: imgName(src), imgKind: kind });
      addItem('image', '图片 ' + imgName(src), 'attempt',
        kind === 'local' ? '本地图片：将从已连接的图片文件夹/拖入文件按文件名匹配后粘贴，匹配不到留占位：' + src
          : kind === 'data' ? 'dataURI 图片：将转文件粘贴进编辑器'
          : '远程图片：将下载后以文件粘贴进编辑器，失败留占位：' + src);
    }
    /* Image token anywhere: 【插图：![alt](src)】 / ![alt](src) / ![[file]] */
    const IMG_RE = /【\s*插图\s*[:：]\s*!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*】|!\[\[([^\]]+)\]\]|!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    function pushParagraph(text) {
      let last = 0, m, any = false;
      IMG_RE.lastIndex = 0;
      const notes = [];
      const emitText = (t) => {
        const clean = t.replace(/^\s+|\s+$/g, '');
        if (!clean) return;
        push('<p>' + clean.split('\n').map((b) => inline(b, notes)).join('<br>') + '</p>',
          clean.split('\n').map(plainInline).join('\n'));
      };
      while ((m = IMG_RE.exec(text))) {
        any = true;
        emitText(text.slice(last, m.index));
        const alt = m[1] != null ? m[1] : (m[4] != null ? m[4] : '');
        const src = m[2] || m[3] || m[5];
        pushImage(src, alt);
        last = m.index + m[0].length;
      }
      emitText(text.slice(last));
      notes.forEach((n) => items.push(n));
      return any;
    }

    if (meta.cover) addItem('cover', '封面图', 'attempt', 'frontmatter cover 将自动设为封面：' + meta.cover);

    let i = 0, firstBlock = true, lastHeading = '';
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }

      // fenced code
      const fence = line.match(/^```(\S*)\s*$/);
      if (fence) {
        const buf = []; i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
        i++;
        push('<pre>' + esc(buf.join('\n')) + '</pre>', buf.join('\n'));
        addItem('code', '代码块' + (fence[1] ? ' (' + fence[1] + ')' : ''), 'degraded', '粘贴通道会降级为普通段落，已用 pre 保留缩进文本；如需 X 原生代码块请用 Insert 菜单重建');
        firstBlock = false; continue;
      }
      // block math
      if (/^\$\$\s*$/.test(line) || /^\$\$.+\$\$$/.test(line.trim())) {
        let tex = line.trim().replace(/^\$\$|\$\$$/g, '');
        if (!tex) { const buf = []; i++; while (i < lines.length && !/^\$\$\s*$/.test(lines[i])) buf.push(lines[i++]); tex = buf.join('\n'); }
        i++;
        push('<p>$$' + esc(tex) + '$$</p>', '$$' + tex + '$$');
        addItem('latex', 'LaTeX 公式', 'degraded', '粘贴通道无法生成 X 原生 LaTeX 块，已保留 $$ 原文');
        firstBlock = false; continue;
      }
      // heading (ATX + setext)
      let hm = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (!hm && i + 1 < lines.length && /^(=+|-+)\s*$/.test(lines[i + 1]) && line.trim()) {
        hm = [line, lines[i + 1][0] === '=' ? '#' : '##', line.trim()]; i++;
      }
      if (hm) {
        const level = hm[1].length, text = stripMd(hm[2]); lastHeading = text;
        if (level === 1 && !title && opts.h1AsTitle && firstBlock) {
          title = text; titleFrom = '首个 H1';
          addItem('title', '标题', 'native', '首个 H1 已提取为文章标题，不重复写入正文');
        } else {
          const tag = level <= 1 ? 'h1' : 'h2';
          push('<' + tag + '>' + inline(hm[2]) + '</' + tag + '>', text);
          addItem('heading', '标题 H' + level, level <= 2 ? 'native' : 'degraded', level <= 2 ? '以 ' + tag + ' 写入' : 'X 只有两级标题，H' + level + ' 已降为 h2');
        }
        i++; firstBlock = false; continue;
      }
      // hr
      if (/^(\*\*\*|---|___)\s*$/.test(line.trim())) {
        push('<p>————————</p>', '————————');
        addItem('hr', '分割线', 'degraded', 'X 粘贴白名单会丢弃 hr，已用文本分隔线保留位置');
        i++; firstBlock = false; continue;
      }
      // standalone image / 【插图：![..](..)】 / obsidian embed (whole line)
      const imgLine = line.trim().match(/^【\s*插图\s*[:：]\s*!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*】$/) ||
        line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/) ||
        line.trim().match(/^!\[\[([^\]]+)\]\]$/);
      if (imgLine) {
        pushImage(imgLine[2] || imgLine[1], imgLine[2] ? imgLine[1] : '');
        i++; firstBlock = false; continue;
      }
      // standalone tweet link
      const tw = line.trim().match(/^(https?:\/\/(?:x\.com|twitter\.com)\/\S+\/status\/\d+\S*)$/);
      if (tw) {
        push('<p><a href="' + esc(tw[1]) + '">' + esc(tw[1]) + '</a></p>', tw[1]);
        addItem('tweet', '推文嵌入', 'degraded', '已写入链接，X 是否自动转嵌入卡片需在编辑器里确认');
        i++; firstBlock = false; continue;
      }
      // table -> table segment (side panel renders PNG by default; text fallback kept)
      if (/^\|.*\|\s*$/.test(line.trim()) && i + 1 < lines.length && /^\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]) && lines[i + 1].includes('-')) {
        const rows = [];
        while (i < lines.length && /^\|.*\|\s*$/.test(lines[i].trim())) {
          if (!/^\|?[\s:|-]+\|?\s*$/.test(lines[i])) {
            rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => stripMd(c.trim())));
          }
          i++;
        }
        flush();
        const textRows = rows.map((r) => r.join(' | '));
        segments.push({ type: 'table', rows, caption: lastHeading || '表格',
          html: '<p>' + textRows.map((r) => esc(r)).join('<br>') + '</p>', text: textRows.join('\n') });
        addItem('table', '表格 → 图片 (' + rows.length + ' 行)', 'attempt', '默认渲染成深色高对比 PNG 在对应位置粘贴（设置可关，关时降级为文本表格）');
        firstBlock = false; continue;
      }
      // blockquote
      if (/^>\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
        push('<blockquote>' + buf.map((b) => inline(b)).join('<br>') + '</blockquote>', buf.map(plainInline).join('\n'));
        addItem('quote', '引用', 'native', '以 blockquote 写入');
        firstBlock = false; continue;
      }
      // lists (nested by indent)
      if (/^\s*(?:[-*+]|\d+[.)])\s+/.test(line)) {
        const entries = [];
        while (i < lines.length && /^\s*(?:[-*+]|\d+[.)])\s+/.test(lines[i])) {
          const m = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
          entries.push({ depth: Math.floor(m[1].length / 2), ordered: /\d/.test(m[2]), text: m[3] });
          i++;
        }
        // build nested html
        let html = '', stack = [];
        const closeTo = (d) => { while (stack.length > d) html += '</li></' + stack.pop() + '>'; };
        entries.forEach((e) => {
          const tag = e.ordered ? 'ol' : 'ul';
          let txt = e.text;
          const task = txt.match(/^\[([ xX])\]\s+(.*)$/);
          if (task) txt = (task[1].toLowerCase() === 'x' ? '☑ ' : '☐ ') + task[2];
          if (e.depth >= stack.length) { html += '<' + tag + '><li>' + inline(txt); stack.push(tag); }
          else if (stack[e.depth] !== tag) { closeTo(e.depth); html += '<' + tag + '><li>' + inline(txt); stack.push(tag); }
          else { closeTo(e.depth + 1); html += '</li><li>' + inline(txt); }
        });
        closeTo(0);
        push(html, entries.map((e) => '  '.repeat(e.depth) + (e.ordered ? '1. ' : '- ') + plainInline(e.text.replace(/^\[[ xX]\]\s+/, ''))).join('\n'));
        addItem('list', '列表 (' + entries.length + ' 项)', 'native', '以 ul/ol 写入，嵌套层级保留');
        firstBlock = false; continue;
      }
      // paragraph (merge consecutive plain lines)
      const buf = [line.trim()]; i++;
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>\s?|\s*(?:[-*+]|\d+[.)])\s+|!\[|【\s*插图|\$\$)/.test(lines[i]) && !/^(\*\*\*|---)\s*$/.test(lines[i].trim())) {
        buf.push(lines[i].trim()); i++;
      }
      pushParagraph(buf.join('\n'));
      if (/\*\*|__|\*[^*]|~~|\[[^\]]+\]\(/.test(buf.join(' '))) addItem('inline', '行内格式', 'native', '粗体/斜体/删除线/链接以白名单 HTML 写入');
      firstBlock = false;
    }
    flush();
    const html = segments.map((s) => s.type === 'html' ? s.html : s.type === 'table' ? s.html : '<p>[图片: ' + esc(s.alt || s.src) + ']</p>').join('\n');
    const text = segments.map((s) => s.type === 'html' || s.type === 'table' ? s.text : '[图片: ' + (s.alt || s.src) + ']').join('\n\n');
    return { title, titleFrom, cover: meta.cover || '', segments, html, text, items };
  }
  return { convert, inline, stripMd, esc };
});
