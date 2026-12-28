
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { BASE, posts, postsEn } from '../../data/site'
import { BlogCard, Masonry, Wrap, useLang } from '../../components/site'
import { head, jsonLd, SITE } from '../../lib/seo'
export const Route=createFileRoute('/blog/$slug')({
loader:({params})=>{const post=posts.find(p=>p.slug===params.slug);if(!post)throw notFound();return{post}},
head:({loaderData})=>{const p=loaderData!.post;const h=head(`${postsEn[p.slug].title} — md2x-articles blog`,postsEn[p.slug].desc,`/blog/${p.slug}/`);return{...h,scripts:jsonLd({'@context':'https://schema.org','@type':'BlogPosting',headline:postsEn[p.slug].title,description:postsEn[p.slug].desc,datePublished:p.date,url:`${SITE}/blog/${p.slug}/`,author:{'@type':'Organization',name:'md2x-articles'}})}},
component:PostPage})
function PostPage(){const{post:raw}=Route.useLoaderData();const{t,lang}=useLang();const p=lang==='en'?{...raw,...postsEn[raw.slug]}:raw;const more=posts.filter(x=>x.slug!==raw.slug)
return <main><section className="grid-bg relative"><Wrap className="max-w-4xl py-16"><Link to="/blog" className="font-semibold text-grey hover:text-brand">{t('blog.back')}</Link>
<h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">{p.title}</h1><p className="mt-5 text-grey">md2x-articles · {p.date}</p></Wrap></section>
<Wrap className="max-w-4xl py-14"><img src={`${BASE}/assets/${p.img}.webp`} alt={p.title} width={560} height={800} className="mx-auto max-h-[480px] w-auto rounded-3xl ring-1 ring-line"/>
<article className="mt-12">{p.body.map((b,i)=><div key={i}>{b.h&&<h2 className="mb-4 mt-10 text-2xl font-bold">{b.h}</h2>}{b.p&&<p className="mb-5 text-[17px] leading-8 text-grey">{b.p}</p>}{b.list&&<ul className="mb-5 list-disc space-y-2 pl-6 text-[17px] leading-8 text-grey">{b.list.map(x=><li key={x}>{x}</li>)}</ul>}</div>)}</article>
<h2 className="mb-6 mt-16 text-2xl font-bold">{t('blog.more')}</h2><Masonry>{more.map((x,i)=><BlogCard key={x.slug} p={x} index={i}/>)}</Masonry></Wrap></main>}
