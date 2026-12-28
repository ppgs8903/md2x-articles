'use strict';
const assert = require('assert');
const { convert } = require('../markdown.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log('ok -', m); };

let r = convert('---\ntitle: 我的标题\ncover: cover.png\n---\n# H1\n\n正文 **粗** *斜* ~~删~~ [链](https://a.com) `code`\n');
ok(r.title === '我的标题' && r.titleFrom === 'frontmatter', 'frontmatter title');
ok(r.items.some((i) => i.kind === 'cover' && i.status === 'attempt'), 'cover auto-set attempt');
ok(r.html.includes('<strong>粗</strong>') && r.html.includes('<em>斜</em>') && r.html.includes('<del>删</del>'), 'inline styles');
ok(r.html.includes('<a href="https://a.com">链</a>'), 'link');
ok(r.html.includes('`code`'), 'inline code keeps backticks');

r = convert('# 文章名\n\n第一段\n\n## 小节\n\n#### 深标题\n');
ok(r.title === '文章名', 'first H1 as title');
ok(!r.html.includes('文章名'), 'H1 not duplicated in body');
ok(r.html.includes('<h2>小节</h2>') && r.html.includes('<h2>深标题</h2>'), 'h2 + deep heading degraded to h2');

r = convert('- a\n- b\n  - b1\n1. one\n2. two\n- [x] done\n- [ ] todo\n');
ok(r.html.includes('<ul>') && r.html.includes('<ol>') && r.html.includes('☑') && r.html.includes('☐'), 'lists + tasks');

r = convert('```py\nprint("<hi>")\n```\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n---\n\n$$\nx^2\n$$\n\n> 引用\n');
ok(r.html.includes('<pre>') && r.html.includes('&lt;hi&gt;'), 'code block escaped in pre');
ok(r.html.includes('A | B') && r.html.includes('1 | 2'), 'table as readable text');
ok(r.items.filter((i) => i.status === 'degraded').length >= 3, 'code/hr/latex marked degraded');
ok(r.segments.some((x) => x.type === 'table' && x.rows.length === 2), 'table segment for PNG rendering');
ok(r.html.includes('<blockquote>引用</blockquote>'), 'blockquote');

r = convert('前文\n\n![图](https://example.com/a.png)\n\n后文\n\nhttps://x.com/user/status/123456\n');
ok(r.segments.some((s) => s.type === 'image' && s.src.endsWith('a.png')), 'standalone image segment');
ok(r.segments.filter((s) => s.type === 'html').length === 3, 'html split around image (one block per segment)');
ok(r.segments.map((x) => x.type).join(',') === 'html,image,html,html', 'segment order preserved around image');
ok(r.items.some((i) => i.kind === 'tweet'), 'tweet link item');

r = convert('![[obsidian.png]]\n');
ok(r.segments[0].type === 'image' && r.segments[0].src === 'obsidian.png', 'obsidian embed segment');

r = convert('<script>alert(1)</script>\n');
ok(!r.html.includes('<script>'), 'raw HTML escaped');

r = convert('前文【插图：![封面](images/01-cover.jpg)】后文\n\n段落里 ![行内图](a/b.png) 继续\n');
ok(r.segments.filter((x) => x.type === 'image').length === 2, 'wrapped + inline images become image segments');
ok(r.segments.find((x) => x.type === 'image').alt === '封面', 'wrapped image alt kept for caption');
ok(r.segments.find((x) => x.type === 'image').imgKind === 'local', 'local relative path kind');
ok(!r.html.includes('【插图'), 'wrapper text removed');

r = convert('# 标题\n\n![封面](images/01.jpg)\n\n正文\n\n![示意](images/02.png)\n', { h1AsTitle: true });
{
  const imgs = r.segments.filter((x) => x.type === 'image');
  ok(imgs.length === 2, 'sample md: 2 images parsed');
  ok(imgs.map((x) => x.alt).join(',') === '封面,示意', 'sample md: alt order correct');
  ok(imgs.every((x) => x.imgKind === 'local'), 'sample md: all local');
}

console.log('\nAll ' + n + ' assertions passed.');

/* v1.1.2: Markdown path -> needed folder (pure functions from localImages) */
(async () => {
  const { folderForSrc, neededImageFolders } = await import('../src/localImages.js');
  const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m);
  eq(folderForSrc('images/01-cover.jpg'), { dir: 'images', name: 'images' }, 'folder: images/01.jpg');
  eq(folderForSrc('./assets/img/a.png'), { dir: 'assets/img', name: 'img' }, 'folder: nested dir');
  eq(folderForSrc('a.png'), null, 'folder: bare filename none');
  eq(folderForSrc('https://example.com/x/a.png'), null, 'folder: remote none');
  eq(folderForSrc('data:image/png;base64,xx'), null, 'folder: data none');
  const need = neededImageFolders([
    { src: 'images/01.jpg', imgKind: 'local' },
    { src: 'images/02.png', imgKind: 'local' },
    { src: 'other/03.png', imgKind: 'local' },
    { src: 'https://e.com/04.png', imgKind: 'remote' },
  ]);
  ok(need.length === 2 && need[0].name === 'images' && need[0].count === 2, 'needed folders grouped with counts');
  console.log('folder assertions done, total ' + n);
})().catch((e) => { console.error(e); process.exit(1); });
