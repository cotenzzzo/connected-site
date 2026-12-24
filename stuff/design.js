const isDraft=new URLSearchParams(location.search).get('draft')==='1'
const settings=stuffFetch(isDraft?'/api/site?draft=true':/\/(sell|rules|mechanics)\.html$/.test(location.pathname)?'/api/guide':'/api/site').then(async r=>{
 if(!r.ok)throw Error('Откройте предпросмотр из админки')
 const s=await r.json()
 const style=document.createElement('style')
 style.textContent=`
 body,dialog{background:${s.paper};color:${s.ink};font-family:"${s.font}",sans-serif}
 .word,.logo,header a:first-child,.spread h1{font-family:"${s.font}",sans-serif}
 .tabs .chosen,.chosen,#invite a,.empty a,.spread button,.bio button,.summary button,.event-sale [data-do],.blue{color:${s.accent}}
 #cats .active span{background:${s.accent}}
 .folder rect{fill:${s.folder}}.folder path{fill:${s.folder};filter:brightness(.85)}
 .word path{stroke:${s.accent}}
 .word{font-size:min(clamp(55px,7.1vw,115px),${82/Math.max(1,s.title.length)}vw)}
 .frames{grid-template-columns:repeat(${s.cols},1fr);gap:${s.gap}px}
 .dense .frames{grid-template-columns:repeat(${s.cols+3},1fr)}
 @media(max-width:900px){.frames{grid-template-columns:repeat(${Math.min(4,s.cols)},1fr)}}
 @media(max-width:650px){
 .word{font-size:${Math.min(10.1,105/s.title.length)}vw}
 .frames{grid-template-columns:repeat(${s.mobile},1fr);gap:${Math.round(s.gap*.6)}px}
 .dense .frames{grid-template-columns:repeat(${s.mobile+1},1fr)}
 .tabs{gap:clamp(9px,3.2vw,20px);font-size:clamp(12px,3.45vw,15px);flex-wrap:wrap;align-items:center}.tabs a{white-space:nowrap;padding:9px 0}.logo{font-size:${Math.min(17,158/s.brand.length)}px}
 }
 ${s.collage?'':'.file,.scribble{display:none}'}
 ${s.underline?'':'.word svg{display:none}'}
 ${s.folders?'':'.folder{display:none}'}
 ${s.player?'':'#music{display:none}'}
 `
 document.head.append(style)
 const brand=document.querySelector('header a:first-child')
 if(brand)brand.textContent=s.brand
 if(isDraft){
  const badge=document.createElement('a')
  badge.href='/admin/stuff/';badge.textContent='← Черновик · в редактор'
  badge.style.cssText='display:block;background:#154df6;color:white;text-align:center;padding:8px'
  document.body.prepend(badge)
  document.querySelectorAll('a[href="/stuff/rules.html"],a[href="/stuff/"]').forEach(a=>a.search='?draft=1')
 }
 return s
})
