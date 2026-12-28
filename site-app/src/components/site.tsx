import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ChevronLeft, ChevronRight, Columns3, Download, LayoutGrid, List } from 'lucide-react'
import { BASE, postsEn, shots, type Post } from '../data/site'
import i18n, { initLang } from '../lib/i18n'
export const useLang=()=>{const{t,i18n:ii}=useTranslation();return{t,lang:(ii.language==='zh'?'zh':'en') as 'en'|'zh'}}
export const Wrap=({children,className=''}:{children:ReactNode;className?:string})=><div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
export const Btn=({href,children,ghost}:{href:string;children:ReactNode;ghost?:boolean})=><a href={href} {...(href.endsWith('.zip')?{download:true}:{})} className={ghost?'inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-semibold text-ink hover:bg-mist':'inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark'}>{children}</a>
function LangToggle(){const{lang}=useLang();const set=(l:string)=>{i18n.changeLanguage(l);try{localStorage.setItem('md2x-lang',l)}catch{};document.documentElement.lang=l==='zh'?'zh-CN':'en'}
return <div className="flex items-center rounded-full border border-line p-0.5 text-[13px] font-semibold" role="group" aria-label="Language">
{(['en','zh'] as const).map(l=><button key={l} onClick={()=>set(l)} aria-pressed={lang===l} className={`rounded-full px-2.5 py-1 ${lang===l?'bg-mist text-ink':'text-grey hover:text-ink'}`}>{l==='en'?'EN':'中文'}</button>)}</div>}
export function Header(){const{t}=useLang();useEffect(()=>{initLang()},[])
return <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur"><Wrap className="flex h-14 items-center gap-3">
<a href={`${BASE}/`} className="flex min-w-0 items-center gap-2.5"><img src={`${BASE}/assets/icon.png`} alt="" width={36} height={36} className="rounded-lg"/><span className="hidden whitespace-nowrap text-base font-bold min-[480px]:inline sm:text-lg">md2x-articles</span><span className="hidden text-sm text-grey lg:inline">{t('nav.tag')}</span></a>
<nav className="ml-auto flex shrink-0 items-center gap-3 whitespace-nowrap text-[15px] font-medium sm:gap-5" aria-label="Main">
<a className="hidden hover:text-brand md:inline" href={`${BASE}/#features`}>{t('nav.features')}</a>
<Link className="hover:text-brand" to="/blog">{t('nav.blog')}</Link>
<a className="hidden hover:text-brand md:inline" href={`${BASE}/#install`}>{t('nav.install')}</a>
<LangToggle/>
<a href={`${BASE}/md2x-articles.zip`} download className="group inline-flex items-center gap-2 rounded-full bg-brand py-1.5 pl-4 pr-1.5 font-semibold text-white hover:bg-brand-dark"><Download size={16}/>{t('nav.download')}<span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">v1.0.0</span></a>
</nav></Wrap></header>}
export function Footer(){const{t}=useLang();return <footer className="border-t border-line bg-panel"><Wrap className="grid gap-6 py-8 md:grid-cols-[1.4fr_1fr_1fr]">
<div><div className="flex items-center gap-2.5"><img src={`${BASE}/assets/icon.png`} alt="" width={36} height={36} className="rounded-lg"/><b className="text-lg">md2x-articles</b></div>
<p className="mt-2 max-w-sm text-sm leading-6 text-grey">{t('footer.desc')}</p>
<p className="mt-2 text-sm text-grey/70">{t('footer.notx')}</p></div>
<nav aria-label={t('footer.product')}><h3 className="font-bold">{t('footer.product')}</h3><ul className="mt-2.5 space-y-1.5 text-sm text-grey">
<li><a className="hover:text-ink" href={`${BASE}/#features`}>{t('nav.features')}</a></li><li><a className="hover:text-ink" href={`${BASE}/#shots`}>{t('nav.shots')}</a></li>
<li><a className="hover:text-ink" href={`${BASE}/#install`}>{t('nav.install')}</a></li><li><a className="hover:text-ink" href={`${BASE}/md2x-articles.zip`} download>{t('footer.dlzip')}</a></li>
<li><a className="hover:text-ink" href="https://github.com/ppgs8903/md2x-articles">GitHub</a></li></ul></nav>
<nav aria-label={t('footer.resources')}><h3 className="font-bold">{t('footer.resources')}</h3><ul className="mt-2.5 space-y-1.5 text-sm text-grey">
<li><Link className="hover:text-ink" to="/blog">{t('nav.blog')}</Link></li>
<li><Link className="hover:text-ink" to="/privacy">{t('footer.privacy')}</Link></li>
<li><Link className="hover:text-ink" to="/terms">{t('footer.terms')}</Link></li>
<li><Link className="hover:text-ink" to="/disclaimer">{t('footer.disclaimer')}</Link></li></ul></nav>
</Wrap><div className="border-t border-line"><Wrap className="flex flex-wrap gap-x-6 gap-y-1 py-3 text-xs text-grey/70"><span>© 2026 md2x-articles</span><span>Markdown → X Articles</span><span>{t('footer.fine')}</span></Wrap></div></footer>}
export const Section=({id,title,sub,children}:{id?:string;title:string;sub?:string;children:ReactNode})=><section id={id} className="py-10 sm:py-14"><Wrap><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>{sub&&<p className="mt-2 max-w-2xl leading-6 text-grey">{sub}</p>}<div className="mt-6">{children}</div></Wrap></section>
export function Marquee(){const{t}=useLang();const items=t('marquee',{returnObjects:true}) as string[];const row=[...items,...items]
return <div className="marquee-wrap marquee-mask overflow-hidden border-y border-line py-2.5" aria-hidden="true"><div className="marquee-track flex w-max items-center">
{row.map((x,i)=><span key={i} className="flex items-center whitespace-nowrap text-sm text-grey"><span className="px-5">{x}</span><span className="text-brand">/</span></span>)}
</div></div>}
export function Carousel(){const{t,lang}=useLang();const[i,setI]=useState(0);const[paused,setPaused]=useState(false);const drag=useRef<number|null>(null)
useEffect(()=>{if(paused)return;const id=setInterval(()=>setI(v=>(v+1)%shots.length),4000);return()=>clearInterval(id)},[paused])
const go=(n:number)=>setI((n+shots.length)%shots.length)
const off=(n:number)=>{let d=n-i;if(d>shots.length/2)d-=shots.length;if(d<-shots.length/2)d+=shots.length;return d}
return <div onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
<div className="relative h-[430px] touch-pan-y select-none overflow-hidden sm:h-[460px]"
onPointerDown={e=>{drag.current=e.clientX}} onPointerUp={e=>{if(drag.current===null)return;const dx=e.clientX-drag.current;drag.current=null;if(dx<-40)go(i+1);else if(dx>40)go(i-1)}}>
{shots.map((s,n)=>{const d=off(n);const abs=Math.abs(d);return <article key={s.src} aria-hidden={d!==0} onClick={()=>d!==0&&go(n)}
className="absolute left-1/2 top-2 w-[min(620px,84vw)] cursor-pointer overflow-hidden rounded-3xl border border-line bg-panel shadow-2xl transition-transform duration-500 ease-out"
style={{transform:`translateX(calc(-50% + ${d*58}%)) scale(${d===0?1:0.88})`,opacity:abs>1?0:d===0?1:0.35,zIndex:10-abs,pointerEvents:abs>1?'none':'auto'}}>
<div className="grid sm:grid-cols-[1fr_auto]"><div className="order-2 p-5 sm:order-1 sm:p-7">
<p className="text-sm font-bold text-brand">{n+1} / {shots.length}</p>
<h3 className="mt-2 text-2xl font-bold">{s[lang].t}</h3><p className="mt-2 leading-6 text-grey">{s[lang].d}</p></div>
<div className="grid-bg order-1 bg-mist p-4 sm:order-2"><img src={`${BASE}/assets/${s.src}.webp`} alt={s[lang].t} width={560} height={800} draggable={false} className="mx-auto h-[240px] w-auto rounded-2xl shadow-2xl ring-1 ring-line sm:h-[330px]"/></div></div></article>})}
<button aria-label={t('carousel.prev')} onClick={()=>go(i-1)} className="absolute left-1 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel text-ink shadow-lg hover:border-brand hover:text-brand sm:left-4"><ChevronLeft size={22}/></button>
<button aria-label={t('carousel.next')} onClick={()=>go(i+1)} className="absolute right-1 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel text-ink shadow-lg hover:border-brand hover:text-brand sm:right-4"><ChevronRight size={22}/></button>
</div>
<div className="mt-1 flex items-center justify-center gap-1.5">{shots.map((x,n)=><button key={x.src} aria-label={`${n+1}`} onClick={()=>go(n)} className="py-2"><span className={`block h-1.5 rounded-full transition-all duration-300 ${n===i?'w-10 bg-brand':'w-4 bg-line hover:bg-grey'}`}/></button>)}</div>
</div>}
const imgH=['h-44','h-28','h-56','h-36']
export type BlogLayout='grid'|'list'|'masonry'
export const BlogCard=({p,index=0,variant='masonry'}:{p:Post;index?:number;variant?:BlogLayout})=>{const{t,lang}=useLang();const c=lang==='en'?postsEn[p.slug]:p
const img=(cls:string)=><img src={`${BASE}/assets/${p.img}.webp`} alt="" width={560} height={800} loading="lazy" className={cls}/>
const body=(extra='',readCls='mt-3')=><div className={`p-4 ${extra}`}><time className="text-sm font-medium text-brand">{p.date}</time>
<h3 className="mt-2 text-xl font-bold leading-snug"><Link className="hover:text-brand" to="/blog/$slug" params={{slug:p.slug}}>{c.title}</Link></h3>
<p className="mt-2 text-sm leading-6 text-grey">{c.desc}</p>
<Link className={`${readCls} inline-flex items-center gap-1.5 font-semibold text-brand`} to="/blog/$slug" params={{slug:p.slug}}>{t('blog.read')}<ArrowRight size={16}/></Link></div>
if(variant==='list')return <article className="flex overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60">
<Link to="/blog/$slug" params={{slug:p.slug}} className="grid-bg grid w-24 shrink-0 place-items-center bg-mist p-2 sm:w-44 sm:p-3">{img('h-28 w-auto rounded-xl ring-1 ring-line sm:h-36')}</Link>
{body('min-w-0 self-center')}</article>
if(variant==='grid')return <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60">
<Link to="/blog/$slug" params={{slug:p.slug}} className="grid-bg grid h-44 place-items-center bg-mist p-3">{img('h-36 w-auto rounded-xl ring-1 ring-line')}</Link>
{body('flex flex-1 flex-col','mt-auto pt-3')}</article>
return <article className="mb-4 break-inside-avoid overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60">
<Link to="/blog/$slug" params={{slug:p.slug}} className="grid-bg block bg-mist p-3">{img(`mx-auto ${imgH[index%4]} w-auto rounded-xl ring-1 ring-line`)}</Link>
{body()}</article>}
export const Masonry=({children}:{children:ReactNode})=><div className="columns-1 gap-4 sm:columns-2 lg:columns-3">{children}</div>
const layoutOpts=[{id:'grid',icon:LayoutGrid},{id:'list',icon:List},{id:'masonry',icon:Columns3}] as const
export function BlogPosts({items}:{items:Post[]}){const{t}=useLang();const[layout,setLayout]=useState<BlogLayout>('masonry')
useEffect(()=>{try{const s=localStorage.getItem('md2x-blog-layout');if(s==='grid'||s==='list'||s==='masonry')setLayout(s)}catch{}},[])
const pick=(l:BlogLayout)=>{setLayout(l);try{localStorage.setItem('md2x-blog-layout',l)}catch{}}
return <div>
<div className="mb-5 flex items-center justify-end gap-2"><span className="text-sm text-grey">{t('blog.layout')}</span>
<div className="flex items-center rounded-full border border-line p-0.5 text-[13px] font-semibold" role="group" aria-label={t('blog.layout')}>
{layoutOpts.map(({id,icon:Icon})=><button key={id} onClick={()=>pick(id)} aria-pressed={layout===id} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ${layout===id?'bg-mist text-ink':'text-grey hover:text-ink'}`}><Icon size={15}/>{t(`blog.${id}`)}</button>)}
</div></div>
{layout==='grid'&&<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((p,i)=><BlogCard key={p.slug} p={p} index={i} variant="grid"/>)}</div>}
{layout==='list'&&<div className="mx-auto flex max-w-3xl flex-col gap-4">{items.map((p,i)=><BlogCard key={p.slug} p={p} index={i} variant="list"/>)}</div>}
{layout==='masonry'&&<Masonry>{items.map((p,i)=><BlogCard key={p.slug} p={p} index={i} variant="masonry"/>)}</Masonry>}
</div>}
