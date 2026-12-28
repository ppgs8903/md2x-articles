
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Header, Footer } from '../components/site'
import { SITE, OG_IMAGE, jsonLd } from '../lib/seo'
import appCss from '../styles.css?url'
export const Route=createRootRoute({
head:()=>({meta:[{charSet:'utf-8'},{name:'viewport',content:'width=device-width, initial-scale=1'},{title:'md2x-articles — Markdown 导入 X 长文'},{name:'description',content:'把 Markdown 按原文顺序导入 X Articles：格式、图片、封面一次落入，本地运行不收集数据。'},{name:'theme-color',content:'#e60000'},{property:'og:site_name',content:'md2x-articles'},{property:'og:image',content:OG_IMAGE},{name:'twitter:card',content:'summary_large_image'}],
links:[{rel:'stylesheet',href:appCss},{rel:'icon',href:'/md2x-articles/assets/icon.png'}],
scripts:jsonLd({'@context':'https://schema.org','@type':'SoftwareApplication',name:'md2x-articles',applicationCategory:'BrowserApplication',operatingSystem:'Chrome',url:SITE+'/',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}})}),
shellComponent:RootDocument,notFoundComponent:()=><main className="mx-auto max-w-3xl px-6 py-24"><h1 className="text-4xl font-bold">页面不存在</h1><p className="mt-4 text-grey"><a className="font-semibold text-brand" href="/md2x-articles/">返回首页</a></p></main>})
function RootDocument({children}:{children:ReactNode}){return <html lang="zh-CN"><head><HeadContent/></head><body><Header/>{children}<Footer/><Scripts/></body></html>}