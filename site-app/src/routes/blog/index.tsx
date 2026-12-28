
import { createFileRoute } from '@tanstack/react-router'
import { posts } from '../../data/site'
import { BlogCard, Wrap } from '../../components/site'
import { head } from '../../lib/seo'
export const Route=createFileRoute('/blog/')({head:()=>head('博客 — md2x-articles','Markdown 导入 X 长文教程、导入节奏说明、X Articles 改版适配。','/blog/'),component:Blog})
function Blog(){return <main className="bg-mist"><section className="bg-brand text-white"><Wrap className="py-16 sm:py-20"><h1 className="text-5xl font-bold">博客</h1><p className="mt-4 text-lg text-white/85">教程与原理，不编用户数。</p></Wrap></section>
<Wrap className="grid gap-6 py-14 md:grid-cols-3">{posts.map(p=><BlogCard key={p.slug} p={p}/>)}</Wrap></main>}
