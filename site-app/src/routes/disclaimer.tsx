
import { createFileRoute } from '@tanstack/react-router'
import { legal } from '../data/site'
import { Wrap } from '../components/site'
import { head } from '../lib/seo'
const doc=legal['disclaimer']
export const Route=createFileRoute('/disclaimer')({head:()=>head(doc.title+' — md2x-articles',doc.sections[0].p,'/disclaimer/'),component:Legal})
function Legal(){return <main><section className="bg-brand text-white"><Wrap className="max-w-4xl py-16"><h1 className="text-4xl font-bold sm:text-5xl">{doc.title}</h1></Wrap></section>
<Wrap className="max-w-4xl py-14">{doc.sections.map(s=><section key={s.h} className="mb-10"><h2 className="mb-3 text-2xl font-bold">{s.h}</h2><p className="text-[17px] leading-8 text-[#444]">{s.p}</p></section>)}</Wrap></main>}
