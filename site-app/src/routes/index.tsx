import { createFileRoute } from '@tanstack/react-router'
import { Download, FileCheck2, Gauge, Images, ListChecks, ScrollText, ShieldCheck } from 'lucide-react'
import { BASE, features, posts } from '../data/site'
import { BlogCard, Btn, Carousel, Marquee, Section, Wrap } from '../components/site'
import { head } from '../lib/seo'
export const Route=createFileRoute('/')({head:()=>head('md2x-articles — Markdown 导入 X 长文','把 Markdown 按原文顺序导入 X Articles：格式、图片、封面一次落入。','/'),component:Home})
const icons=[FileCheck2,Gauge,Images,ListChecks,ShieldCheck,ScrollText]
const spans=['sm:col-span-2 lg:col-span-2','','','sm:col-span-2 lg:col-span-2','','sm:col-span-2 lg:col-span-2']
function Home(){return <main>
<section className="grid-bg relative overflow-hidden">
<div className="pointer-events-none absolute left-1/2 top-[-320px] h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-brand/20 blur-[140px]"/>
<Wrap className="relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.15fr_.85fr]">
<div><h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">Markdown 写好，<br/>一键导入 <span className="text-brand">X 长文</span></h1>
<p className="mt-4 max-w-xl leading-7 text-grey">标题、标题层级、粗体、列表、引用、链接、图片、封面——按原文顺序落入 X Articles 编辑器。图片串行慢速上传，Crop 和最后发布由你自己点。</p>
<div className="mt-6 flex flex-wrap gap-3"><a href={`${BASE}/md2x-articles.zip`} download className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark"><Download size={18}/>下载插件 zip</a>
<a href="#install" className="rounded-full border border-line px-6 py-3 font-bold hover:bg-mist">安装步骤</a></div>
<p className="mt-4 text-sm text-grey">Chrome 扩展 v1.0.0 · 免费 · 本地运行 · 不收集数据 · 永不自动发布</p></div>
<div className="mx-auto w-full max-w-sm"><img src={`${BASE}/assets/demo-edit.webp`} alt="md2x-articles 侧边栏演示" width={560} height={800} fetchPriority="high" className="mx-auto max-h-[420px] w-auto rounded-3xl shadow-2xl ring-1 ring-line"/></div>
</Wrap></section>
<Marquee/>
<Section id="shots" title="界面截图" sub="响应式侧边栏，窄宽自适应。轮播看编辑、封面、进度与设置。"><Carousel/></Section>
<Section id="features" title="为新版 X 编辑器而做" sub="2026 年 12 月 X 改版 Articles 编辑器（Lexical）后旧工具失效。md2x-articles 按新版结构重新实现，导入前自动预检，结构对不上就停下不上传。">
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{features.map((f,i)=>{const Icon=icons[i];return <article key={f.t} className={`rounded-3xl border border-line bg-panel p-5 hover:border-brand/50 ${spans[i]}`}>
<span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/15 text-brand"><Icon size={21}/></span>
<h3 className="mt-3 text-lg font-bold">{f.t}</h3><p className="mt-1.5 max-w-lg text-[15px] leading-6 text-grey">{f.d}</p></article>})}</div></Section>
<Section id="install" title="一分钟装好" sub="开发者模式加载，不用上架商店。">
<ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[['下载解压','下载 md2x-articles.zip 并解压到一个文件夹。'],['打开扩展页','Chrome 地址栏输入 chrome://extensions，打开右上角开发者模式。'],['加载已解压','点「加载已解压的扩展程序」，选解压出的文件夹。'],['导入文章','打开 X Articles 编辑页，点插件图标，导入 .md 连接图片文件夹，点导入到 X。']].map(([t,d],i)=><li key={t} className="rounded-3xl border border-line bg-panel p-5"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white">{i+1}</span><h3 className="mt-3 text-base font-bold">{t}</h3><p className="mt-1.5 text-[15px] leading-6 text-grey">{d}</p></li>)}</ol>
<div className="mt-3 rounded-3xl border border-line bg-panel p-5 text-[15px] leading-6 text-grey"><b className="text-ink">使用说明：</b>图片串行上传，间隔可在设置调整（默认 1–6 秒随机）；正文分段写入。只操作你已打开的编辑页，不自动发布；页面出现平台提示时队列停下，请手动处理。</div></Section>
<Section id="blog" title="博客" sub="教程与原理。"><div className="grid gap-3 md:grid-cols-3">{posts.map(p=><BlogCard key={p.slug} p={p}/>)}</div></Section>
<Section id="faq" title="常见问题" sub="说 plain 的。"><div className="mx-auto max-w-3xl space-y-2">
{[['图片为什么要连接文件夹？','浏览器安全限制，插件不能静默读本地文件夹。首次授权一次，之后记住句柄，弹窗定位到 Markdown 所在目录。'],['会不会每张图传两次？','只保留单通道、每图赋值一次，并用图片增量验证；增量大于 1 自动删多余。日志记录赋值次数。'],['X 再改版怎么办？','预检结构指纹，对不上停止导入并报告，不盲目上传弄坏草稿。'],['数据去哪了？','全在本地浏览器，不收集、不上传。详见隐私政策。']].map(([q,a])=><details key={q} className="rounded-2xl border border-line bg-panel px-5 py-3.5"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2 text-[15px] leading-6 text-grey">{a}</p></details>)}
</div><div className="mt-8 text-center"><Btn href={`${BASE}/md2x-articles.zip`}><Download size={17}/>下载 v1.0.0</Btn></div></Section>
</main>}
