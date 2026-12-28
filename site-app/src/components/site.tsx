import { Link } from '@tanstack/react-router'
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Download, FileText, Image as ImageIcon, Images, Link2, ListChecks, Quote, ShieldCheck, SlidersHorizontal, Type } from 'lucide-react'
import { BASE, shots, type Post } from '../data/site'
export const Wrap=({children,className=''}:{children:ReactNode;className?:string})=><div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
export const Btn=({href,children,ghost}:{href:string;children:ReactNode;ghost?:boolean})=><a href={href} {...(href.endsWith('.zip')?{download:true}:{})} className={ghost?'inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-semibold text-ink hover:bg-mist':'inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark'}>{children}</a>
export function Header(){return <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur"><Wrap className="flex h-14 items-center gap-3">
<a href={`${BASE}/`} className="flex min-w-0 items-center gap-2.5"><img src={`${BASE}/assets/icon.png`} alt="" width={36} height={36} className="rounded-lg"/><span className="whitespace-nowrap text-base font-bold sm:text-lg">md2x-articles</span><span className="hidden text-sm text-grey md:inline">Markdown → X 文章</span></a>
<nav className="ml-auto flex shrink-0 items-center gap-4 whitespace-nowrap text-[15px] font-medium sm:gap-5" aria-label="主导航">
<a className="hidden hover:text-brand sm:inline" href={`${BASE}/#features`}>功能</a>
<Link className="hover:text-brand" to="/blog">博客</Link>
<a className="hidden hover:text-brand sm:inline" href={`${BASE}/#shots`}>截图</a>
<a className="hidden hover:text-brand md:inline" href={`${BASE}/#install`}>安装</a>
<a href={`${BASE}/md2x-articles.zip`} download className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark"><Download size={16}/>下载<span className="hidden sm:inline">&nbsp;v1.0.0</span></a>
</nav></Wrap></header>}
export function Footer(){return <footer className="border-t border-line bg-panel"><Wrap className="grid gap-6 py-8 md:grid-cols-[1.4fr_1fr_1fr]">
<div><div className="flex items-center gap-2.5"><img src={`${BASE}/assets/icon.png`} alt="" width={36} height={36} className="rounded-lg"/><b className="text-lg">md2x-articles</b></div>
<p className="mt-2 max-w-sm text-sm leading-6 text-grey">Markdown 写好，一键导入 X 长文。本地运行，不收集数据，Crop 和最后发布由你自己点。</p>
<p className="mt-2 text-sm text-grey/70">v1.0.0 · 与 X Corp. 无关</p></div>
<nav aria-label="产品"><h3 className="font-bold">产品</h3><ul className="mt-2.5 space-y-1.5 text-sm text-grey">
<li><a className="hover:text-ink" href={`${BASE}/#features`}>功能</a></li><li><a className="hover:text-ink" href={`${BASE}/#shots`}>截图</a></li>
<li><a className="hover:text-ink" href={`${BASE}/#install`}>安装</a></li><li><a className="hover:text-ink" href={`${BASE}/md2x-articles.zip`} download>下载插件 zip</a></li>
<li><a className="hover:text-ink" href="https://github.com/ppgs8903/md2x-articles">GitHub</a></li></ul></nav>
<nav aria-label="资源与协议"><h3 className="font-bold">资源与协议</h3><ul className="mt-2.5 space-y-1.5 text-sm text-grey">
<li><Link className="hover:text-ink" to="/blog">博客</Link></li>
<li><Link className="hover:text-ink" to="/privacy">隐私政策 Privacy</Link></li>
<li><Link className="hover:text-ink" to="/terms">服务条款 Terms</Link></li>
<li><Link className="hover:text-ink" to="/disclaimer">免责声明 Disclaimer</Link></li></ul></nav>
</Wrap><div className="border-t border-line"><Wrap className="flex flex-wrap gap-x-6 gap-y-1 py-3 text-xs text-grey/70"><span>© 2026 md2x-articles</span><span>Markdown → X Articles</span><span>独立第三方工具，非 X 官方产品</span></Wrap></div></footer>}
export const Section=({id,title,sub,children}:{id?:string;title:string;sub?:string;children:ReactNode})=><section id={id} className="py-10 sm:py-14"><Wrap><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>{sub&&<p className="mt-2 max-w-2xl leading-6 text-grey">{sub}</p>}<div className="mt-6">{children}</div></Wrap></section>
const marqueeItems=[[FileText,'Markdown 导入'],[Type,'标题层级'],[ImageIcon,'图片串行上传'],[Images,'封面可选'],[ListChecks,'自动预检'],[Link2,'链接保真'],[Quote,'引用与列表'],[ShieldCheck,'本地运行'],[SlidersHorizontal,'间隔可调']] as const
export function Marquee(){const row=[...marqueeItems,...marqueeItems]
return <div className="marquee-wrap marquee-mask overflow-hidden border-y border-line py-3" aria-hidden="true"><div className="marquee-track flex w-max gap-3 pr-3">
{row.map(([Icon,t],i)=><span key={i} className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-panel px-4 py-1.5 text-sm font-medium text-grey"><Icon size={17} className="text-brand"/>{t}</span>)}
</div></div>}
export function Carousel(){const[i,setI]=useState(0);const[paused,setPaused]=useState(false)
useEffect(()=>{if(paused)return;const t=setInterval(()=>setI(v=>(v+1)%shots.length),3000);return()=>clearInterval(t)},[paused])
const go=(n:number)=>setI((n+shots.length)%shots.length)
return <div>
<div className="relative overflow-hidden rounded-3xl border border-line bg-panel" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={()=>setPaused(false)}>
<div className="flex transition-transform duration-700 ease-in-out" style={{transform:`translateX(-${i*100}%)`}}>
{shots.map((s,n)=><div key={s.src} className="grid w-full shrink-0 items-center md:grid-cols-2" aria-hidden={n!==i}>
<div className="order-2 p-5 pb-14 sm:p-8 sm:pb-14 md:order-1 md:pb-8 md:pl-20"><p className="font-bold text-brand">{n+1} / {shots.length}</p><h3 className="mt-2 text-2xl font-bold sm:text-3xl">{s.t}</h3><p className="mt-2 leading-6 text-grey">{s.d}</p>
<p className="mt-3 text-sm text-grey/70">自动轮播中 · 点箭头或下方缩略图切换</p></div>
<div className="grid-bg order-1 bg-mist p-4 sm:p-6 md:order-2"><img src={`${BASE}/assets/${s.src}.webp`} alt={`${s.t}演示图`} width={560} height={800} className="mx-auto max-h-[380px] w-auto rounded-2xl shadow-2xl ring-1 ring-line"/></div>
</div>)}
</div>
<button aria-label="上一张" onClick={()=>go(i-1)} className="absolute left-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-brand text-white shadow-lg ring-2 ring-white/40 hover:bg-brand-dark"><ChevronLeft size={26}/></button>
<button aria-label="下一张" onClick={()=>go(i+1)} className="absolute right-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-brand text-white shadow-lg ring-2 ring-white/40 hover:bg-brand-dark"><ChevronRight size={26}/></button>
<span className="absolute right-4 top-4 z-10 rounded-full bg-black/70 px-3 py-1 text-sm font-bold text-white">{i+1} / {shots.length}</span>
<div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-full bg-black/60 px-3 py-2">{shots.map((x,n)=><button key={x.src} aria-label={`第${n+1}张`} onClick={()=>go(n)} className={`h-3 rounded-full transition-all ${n===i?'w-9 bg-brand':'w-3 bg-white/60 hover:bg-white'}`}/>)}</div>
</div>
<div className="mt-3 grid grid-cols-4 gap-3">{shots.map((x,n)=><button key={x.src} onClick={()=>go(n)} aria-label={`查看${x.t}`} className={`overflow-hidden rounded-2xl border bg-panel p-2 text-left ${n===i?'border-brand ring-2 ring-brand/60':'border-line opacity-70 hover:opacity-100'}`}>
<img src={`${BASE}/assets/${x.src}.webp`} alt="" width={560} height={800} loading="lazy" className="mx-auto h-20 w-auto rounded-lg sm:h-24"/>
<span className="mt-1.5 block truncate text-center text-xs font-semibold sm:text-sm">{x.t}</span></button>)}</div>
</div>}
export const BlogCard=({p}:{p:Post})=><article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60">
<Link to="/blog/$slug" params={{slug:p.slug}} className="grid-bg block bg-mist p-3"><img src={`${BASE}/assets/${p.img}.webp`} alt="" width={560} height={800} loading="lazy" className="mx-auto h-36 w-auto rounded-xl ring-1 ring-line"/></Link>
<div className="flex flex-1 flex-col p-4"><time className="text-sm font-medium text-brand">{p.date}</time>
<h3 className="mt-2 text-xl font-bold leading-snug"><Link className="hover:text-brand" to="/blog/$slug" params={{slug:p.slug}}>{p.title}</Link></h3>
<p className="mt-2 flex-1 text-sm leading-6 text-grey">{p.desc}</p>
<Link className="mt-3 inline-flex items-center gap-1.5 font-semibold text-brand" to="/blog/$slug" params={{slug:p.slug}}>阅读全文<ArrowRight size={16}/></Link></div></article>
