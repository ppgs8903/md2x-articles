
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Header, Footer } from '../components/site'
import { SITE, OG_IMAGE, jsonLd } from '../lib/seo'
import appCss from '../styles.css?url'
export const Route=createRootRoute({
head:()=>({meta:[{charSet:'utf-8'},{name:'viewport',content:'width=device-width, initial-scale=1'},{title:'md2x-articles — Markdown to X Articles'},{name:'description',content:'Put a finished Markdown draft into the X Articles editor. Title, formatting, images and cover, in order. Runs locally, collects nothing.'},{name:'theme-color',content:'#09090b'},{property:'og:site_name',content:'md2x-articles'},{property:'og:image',content:OG_IMAGE},{name:'twitter:card',content:'summary_large_image'}],
links:[{rel:'stylesheet',href:appCss},{rel:'icon',href:'/md2x-articles/assets/icon.png'}],
scripts:jsonLd({'@context':'https://schema.org','@type':'SoftwareApplication',name:'md2x-articles',applicationCategory:'BrowserApplication',operatingSystem:'Chrome',url:SITE+'/',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}})}),
shellComponent:RootDocument,notFoundComponent:()=><main className="mx-auto max-w-3xl px-6 py-24"><h1 className="text-4xl font-bold">Page not found</h1><p className="mt-4 text-grey"><a className="font-semibold text-brand" href="/md2x-articles/">Back home</a></p></main>})
function RootDocument({children}:{children:ReactNode}){return <html lang="en"><head><HeadContent/></head><body><Header/>{children}<Footer/><Scripts/></body></html>}