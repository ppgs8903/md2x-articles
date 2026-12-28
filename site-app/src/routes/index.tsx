import { createFileRoute } from '@tanstack/react-router'
import { Download, FileCheck2, Gauge, Images, ListChecks, ScrollText, ShieldCheck } from 'lucide-react'
import { BASE, features, posts } from '../data/site'
import { BlogCard, Btn, Carousel, Marquee, Masonry, Section, Wrap, useLang } from '../components/site'
import { head } from '../lib/seo'
export const Route=createFileRoute('/')({head:()=>head('md2x-articles — Markdown to X Articles','Put a finished Markdown draft into the X Articles editor. Title, formatting, images and cover, in order.','/'),component:Home})
const icons=[FileCheck2,Gauge,Images,ListChecks,ShieldCheck,ScrollText]
function Home(){const{t,lang}=useLang();const steps=t('install.steps',{returnObjects:true}) as string[][];const faq=t('faq.items',{returnObjects:true}) as string[][]
return <main>
<section className="grid-bg relative overflow-hidden">
<div className="pointer-events-none absolute left-1/2 top-[-320px] h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-brand/20 blur-[140px]"/>
<Wrap className="relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.15fr_.85fr]">
<div><h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">{t('hero.t1')}<br/>{t('hero.t2a')}<span className="text-brand">{t('hero.t2b')}</span></h1>
<p className="mt-4 max-w-xl leading-7 text-grey">{t('hero.sub')}</p>
<div className="mt-6 flex flex-wrap gap-3"><a href={`${BASE}/md2x-articles.zip`} download className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark"><Download size={18}/>{t('hero.dl')}</a>
<a href="#install" className="rounded-full border border-line px-6 py-3 font-bold hover:bg-mist">{t('hero.steps')}</a></div>
<p className="mt-4 text-sm text-grey">{t('hero.meta')}</p></div>
<div className="mx-auto w-full max-w-sm"><img src={`${BASE}/assets/demo-edit.webp`} alt="md2x-articles side panel" width={560} height={800} fetchPriority="high" className="mx-auto max-h-[420px] w-auto rounded-3xl shadow-2xl ring-1 ring-line"/></div>
</Wrap></section>
<Marquee/>
<Section id="shots" title={t('shots.title')} sub={t('shots.sub')}><Carousel/></Section>
<Section id="features" title={t('features.title')} sub={t('features.sub')}>
<Masonry>{features.map((f,i)=>{const Icon=icons[i];return <article key={f.en.t} className="mb-4 break-inside-avoid rounded-3xl border border-line bg-panel p-5 hover:border-brand/50">
<span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/15 text-brand"><Icon size={21}/></span>
<h3 className="mt-3 text-lg font-bold">{f[lang].t}</h3><p className="mt-1.5 text-[15px] leading-6 text-grey">{f[lang].d}</p></article>})}</Masonry></Section>
<Section id="install" title={t('install.title')} sub={t('install.sub')}>
<ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([s,d],i)=><li key={s} className="rounded-3xl border border-line bg-panel p-5"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white">{i+1}</span><h3 className="mt-3 text-base font-bold">{s}</h3><p className="mt-1.5 text-[15px] leading-6 text-grey">{d}</p></li>)}</ol>
<div className="mt-3 rounded-3xl border border-line bg-panel p-5 text-[15px] leading-6 text-grey"><b className="text-ink">{t('install.noteH')}</b>{t('install.note')}</div></Section>
<Section id="blog" title={t('blog.title')} sub={t('blog.sub')}><Masonry>{posts.map((p,i)=><BlogCard key={p.slug} p={p} index={i}/>)}</Masonry></Section>
<Section id="faq" title={t('faq.title')}><div className="mx-auto max-w-3xl space-y-2">
{faq.map(([q,a])=><details key={q} className="rounded-2xl border border-line bg-panel px-5 py-3.5"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2 text-[15px] leading-6 text-grey">{a}</p></details>)}
</div><div className="mt-8 text-center"><Btn href={`${BASE}/md2x-articles.zip`}><Download size={17}/>{t('dl2')}</Btn></div></Section>
</main>}
