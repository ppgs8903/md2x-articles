
export const SITE='https://ppgs8903.github.io/md2x-articles'
export const OG_IMAGE=`${SITE}/assets/demo-edit.png`
export const head=(title:string,desc:string,path='/')=>({meta:[{title},{name:'description',content:desc},{property:'og:title',content:title},{property:'og:description',content:desc},{property:'og:type',content:'website'},{property:'og:url',content:SITE+path},{property:'og:image',content:OG_IMAGE},{name:'twitter:card',content:'summary_large_image'}],links:[{rel:'canonical',href:SITE+path}]})
export const jsonLd=(o:object)=>[{type:'application/ld+json',children:JSON.stringify(o)}]
