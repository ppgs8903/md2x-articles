import { createFileRoute } from '@tanstack/react-router'
import { Download, FileCheck2, Gauge, Images, ListChecks, ScrollText, ShieldCheck } from 'lucide-react'
import { BASE, features, posts } from '../data/site'
import { BlogCard, Btn, Carousel, Marquee, Section, Wrap } from '../components/site'
import { head } from '../lib/seo'
export const Route=createFileRoute('/')({head:()=>head('md2x-articles — Markdown 导入 X 长文','把写好的 Markdown 导进 X Articles。格式、图片、封面按原文顺序进去。','/'),component:Home})
const icons=[FileCheck2,Gauge,Images,ListChecks,ShieldCheck,ScrollText]
const spans=['sm:col-span-2 lg:col-span-2','','','sm:col-span-2 lg:col-span-2','','sm:col-span-2 lg:col-span-2']
function Home(){return <main>
<section className="grid-bg relative overflow-hidden">
<div className="pointer-events-none absolute left-1/2 top-[-320px] h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-brand/20 blur-[140px]"/>
<Wrap className="relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.15fr_.85fr]">
<div><h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">Markdown 写好了？<br/>导进 <span className="text-brand">X 长文</span></h1>
<p className="mt-4 max-w-xl leading-7 text-grey">不用再一段一段复制粘贴。标题、格式、图片、封面按原文顺序进编辑器。Crop 和发布，你自己点。</p>
<div className="mt-6 flex flex-wrap gap-3"><a href={`${BASE}/md2x-articles.zip`} download className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark"><Download size={18}/>下载插件 zip</a>
<a href="#install" className="rounded-full border border-line px-6 py-3 font-bold hover:bg-mist">安装步骤</a></div>
<p className="mt-4 text-sm text-grey">Chrome 扩展 v1.0.0 · 免费 · 在本地跑 · 不收集数据 · 不替你发布</p></div>
<div className="mx-auto w-full max-w-sm"><img src={`${BASE}/assets/demo-edit.webp`} alt="md2x-articles 侧边栏演示" width={560} height={800} fetchPriority="high" className="mx-auto max-h-[420px] w-auto rounded-3xl shadow-2xl ring-1 ring-line"/></div>
</Wrap></section>
<Marquee/>
<Section id="shots" title="长这样" sub="侧边栏，拖多宽都行。下面是编辑、封面、进度、设置四页。"><Carousel/></Section>
<Section id="features" title="它能做什么" sub="2026 年 12 月 X 换了编辑器，旧工具都失效了。这个是按新版重写的，导之前先检查，结构对不上就不导。">
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{features.map((f,i)=>{const Icon=icons[i];return <article key={f.t} className={`rounded-3xl border border-line bg-panel p-5 hover:border-brand/50 ${spans[i]}`}>
<span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/15 text-brand"><Icon size={21}/></span>
<h3 className="mt-3 text-lg font-bold">{f.t}</h3><p className="mt-1.5 max-w-lg text-[15px] leading-6 text-grey">{f.d}</p></article>})}</div></Section>
<Section id="install" title="安装" sub="还没上架商店，用开发者模式加载，四步。">
<ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[['下载解压','下载 zip，解压到一个固定文件夹，别删。'],['打开扩展页','地址栏输入 chrome://extensions，打开开发者模式。'],['加载','点「加载已解压的扩展程序」，选刚解压的文件夹。'],['开始用','打开 X 长文编辑页，点插件图标，选 .md，连上图片文件夹，点导入。']].map(([t,d],i)=><li key={t} className="rounded-3xl border border-line bg-panel p-5"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white">{i+1}</span><h3 className="mt-3 text-base font-bold">{t}</h3><p className="mt-1.5 text-[15px] leading-6 text-grey">{d}</p></li>)}</ol>
<div className="mt-3 rounded-3xl border border-line bg-panel p-5 text-[15px] leading-6 text-grey"><b className="text-ink">两件事先说清：</b>导入会清空编辑器里已有的内容，旧草稿先另存。图片一张一张传，默认间隔 1–6 秒随机，嫌慢可以在设置里改。</div></Section>
<Section id="blog" title="博客" sub="用法和一些说明。"><div className="grid gap-3 md:grid-cols-3">{posts.map(p=><BlogCard key={p.slug} p={p}/>)}</div></Section>
<Section id="faq" title="常见问题" sub=""><div className="mx-auto max-w-3xl space-y-2">
{[['图片为什么要连接文件夹？','浏览器不让插件偷偷读你的文件夹。第一次授权一次，之后它记得，弹窗直接定位到 .md 所在目录。'],['会不会每张图传两次？','只用一个上传入口，每张图只传一次。传完数一下，多了自动删掉。'],['X 再改版怎么办？','先检查编辑器结构，对不上就停下告诉你，不会把草稿导坏。'],['数据去哪了？','都在你电脑上，不收集、不上传。细节看隐私政策。']].map(([q,a])=><details key={q} className="rounded-2xl border border-line bg-panel px-5 py-3.5"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2 text-[15px] leading-6 text-grey">{a}</p></details>)}
</div><div className="mt-8 text-center"><Btn href={`${BASE}/md2x-articles.zip`}><Download size={17}/>下载 v1.0.0</Btn></div></Section>
</main>}
