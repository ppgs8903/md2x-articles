import { createFileRoute } from '@tanstack/react-router'
import { posts } from '../../data/site'
import { BlogCard, Masonry, Wrap, useLang } from '../../components/site'
import { head } from '../../lib/seo'
export const Route=createFileRoute('/blog/')({head:()=>head('Blog — md2x-articles','How to import Markdown into X Articles, why images go one at a time, and what the Lexical redesign broke.','/blog/'),component:Blog})
function Blog(){const{t}=useLang();return <main><section className="grid-bg relative"><Wrap className="py-12 sm:py-16"><h1 className="text-4xl font-bold sm:text-5xl">{t('blog.title')}</h1><p className="mt-3 text-lg text-grey">{t('blog.sub')}</p></Wrap></section>
<Wrap className="py-10"><Masonry>{posts.map((p,i)=><BlogCard key={p.slug} p={p} index={i}/>)}</Masonry></Wrap></main>}
