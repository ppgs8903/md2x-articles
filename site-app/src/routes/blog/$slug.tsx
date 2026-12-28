
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { BASE, posts } from '../../data/site'
import { BlogCard, Wrap } from '../../components/site'
import { head, jsonLd, SITE } from '../../lib/seo'
export const Route=createFileRoute('/blog/$slug')({
loader:({params})=>{const post=posts.find(p=>p.slug===params.slug);if(!post)throw notFound();return{post}},
head:({loaderData})=>{const p=loaderData!.post;const h=head(`${p.title} — md2x-articles 博客`,p.desc,`/blog/${p.slug}/`);return{...h,scripts:jsonLd({'@context':'https://schema.org','@type':'BlogPosting',headline:p.title,description:p.desc,datePublished:p.date,url:`${SITE}/blog/${p.slug}/`,author:{'@type':'Organization',name:'md2x-articles'}})}},
component:PostPage})
function PostPage(){const{post:p}=Route.useLoaderData();const more=posts.filter(x=>x.slug!==p.slug)
return <main><section className="bg-brand text-white"><Wrap className="max-w-4xl py-16"><Link to="/blog" className="font-semibold text-white/85 hover:text-white">← 博客</Link>
<h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">{p.title}</h1><p className="mt-5 text-white/80">md2x-articles 博客 · {p.date}</p></Wrap></section>
<Wrap className="max-w-4xl py-14"><img src={`${BASE}/assets/${p.img}.webp`} alt={`${p.title}演示图`} width={560} height={800} className="mx-auto max-h-[480px] w-auto rounded-3xl ring-1 ring-line"/>
<article className="mt-12">{p.body.map((b,i)=><div key={i}>{b.h&&<h2 className="mb-4 mt-10 text-2xl font-bold">{b.h}</h2>}{b.p&&<p className="mb-5 text-[17px] leading-8 text-[#444]">{b.p}</p>}{b.list&&<ul className="mb-5 list-disc space-y-2 pl-6 text-[17px] leading-8 text-[#444]">{b.list.map(x=><li key={x}>{x}</li>)}</ul>}</div>)}</article>
<h2 className="mb-6 mt-16 text-2xl font-bold">继续阅读</h2><div className="grid gap-6 sm:grid-cols-2">{more.map(x=><BlogCard key={x.slug} p={x}/>)}</div></Wrap></main>}
