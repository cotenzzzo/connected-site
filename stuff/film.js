const owners=['Аня','Мира','Даша','Лиза','Алиса','Саша','Соня','Ника'].map((name,i)=>({name,sold:[8,14,5,21,0,4,6,11][i],metro:['Курская','Тверская','Динамо','Сокол','Китай-город','Парк культуры','Марксистская','Арбатская'][i]}))
const owner=p=>p.real?p.sid:+p.id%8
function portrait(n){if(owners[n]?.real)return `<img loading="lazy" decoding="async" class="face" style="object-fit:cover" src="${stuffMedia}${owners[n].face}&view=grid" alt="">`
const col=['#ff90bb','#9ed6fc','#ffcb42','#91d4a1','#c7a1ff','#f78860','#e4ec72','#f7aec9'][n]
return `<svg class="face" viewBox="0 0 80 80" style="background:${col}" aria-hidden="true"><g transform="rotate(${n%2?8:-7} 40 40)"><path fill="#14131b" d="M6 75Q${n*3} -5 40 7Q76 3 75 74Z"/><ellipse cx="40" cy="41" rx="23" ry="27" fill="${['#ffdbbe','#bd815f','#eead85'][n%3]}"/><path d="M17 35Q20 8 43 10T65 31L${n%2?30:52} 22L35 32Z"/><path d="M13 35H67Q63 56 44 44L40 38L36 44Q17 53 13 35" fill="${n%3?'#191919':'#ad162a'}"/><path stroke="#fff" stroke-width="2" d="M21 38h7m20 0h7"/><path d="M32 55Q40 ${n%2?61:51} 48 55Q40 65 32 55" fill="#c11b31"/></g></svg>`
}
function sellerRow(p){
const n=owner(p),o=owners[n]
if(!p.real)return ''
return `<a class="line seller" href="#seller-${n}">${portrait(n)}<span>${o.name}<small>${sellerType(o)} · Продано · ${o.sold}</small></span>↗</a>`
}
const byId=id=>products.find(p=>p.id==id)
const order=[],folders=$('#cats')
function buildHeader(){
const files=site.hero.map(h=>[encode(h.label),h.pin])
$('#mast').innerHTML=`<button data-do="home" class="word" aria-label="${encode(site.title)}">${encode(site.title)}<svg viewBox="0 0 300 23"><path d="M4 18Q104 -2 296 8Q130 9 70 20" stroke="#1653ee" stroke-width="3"/></svg></button>`+files.map(([label,id],i)=>`<button data-id="${id}" class="file f${i}"><img alt="" src="${gridPhoto(img(id))}">${label}</button>`).join('')+`<svg class="scribble" viewBox="0 0 80 80"><path d="M41 69C-19 13 14 -6 37 27C67 -14 96 18 38 68L29 73" stroke-width="5" stroke="#f42b14"/></svg>`
folders.innerHTML=groups.map((label,n)=>`<button data-cat="${n}" aria-pressed="false">
 <svg class="folder" aria-hidden="true" viewBox="0 0 64 52">
  <path fill="#409fe6" d="M2 44V9q0-6 6-6h14c5 0 6 6 11 6h23q6 0 6 6v29Z"/>
  <rect fill="#75c8fa" x="2" y="13" width="60" height="36" rx="5"/>
 </svg><span>${label}</span></button>`).join('')
}
function selectFolder(){
 if(!folders.children[cat])return
 for(const button of folders.children){
  const selected=Number(button.dataset.cat)===cat
  button.classList.toggle('active',selected)
  button.setAttribute('aria-pressed',selected)
 }
 const button=folders.children[cat], box=button.getBoundingClientRect(), row=folders.getBoundingClientRect()
 if(box.left<row.left+6)folders.scrollLeft+=box.left-row.left-10
 else if(box.right>row.right-6)folders.scrollLeft+=box.right-row.right+10
}
window.addEventListener('resize',()=>{if(!$('nav').hidden)selectFolder()})
let inspo=false,dense=false
const inMode=p=>archive?!!p.sold:!p.inactive&&!p.sold&&(location.hash!=="#finds"||p.find)&&(inspo?!p.real&&!p.find:!!(p.real||p.find))
const sellerType=o=>o.kind==='store'?'Винтажный магазин':'Частный продавец'
function gridPhoto(url){
 return url.includes('/stuff/images/')?stuffHome+'grid/'+url.split('/stuff/images/').pop()+'.webp':url+(url.includes('?')?'&':'?')+'view=grid'
}
function priceTag(p){
 if(!p.find)return '<span>'+findPrice(p)+'</span>'
 const avito=/(^|\.)avito\.ru$/i.test(new URL(p.shop).hostname)
 const text=p.price?findPrice(p):avito?'На Авито':'Цена у бренда'
 const compact=p.price?text:avito?'На Авито':'У бренда'
 return '<span class="findTag" aria-label="Находка · '+text+'"><i>'+text+'</i><i>'+compact+'</i><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M2 2h8v8"/></svg></span>'
}
document.addEventListener('load',event=>{
 const photo=event.target
 if(photo.matches?.('img[data-seller-photo]'))photo.classList.toggle('landscape',photo.naturalWidth>photo.naturalHeight)
},true)
function frame(p){return `<div class="frame"><button data-id="${p.id}"><img ${p.real||p.sold?'data-seller-photo':''} loading="lazy" decoding="async" alt="${p.name}" src="${gridPhoto(img(p.id))}">${inspo?'':p.inactive?'<span>Снято</span>':p.sold?'<span>Продано</span>':p.status==='reserved'?'<span>Бронь</span>':p.real||p.find?priceTag(p):''}</button>${heart(p.id)}</div>`}
function frames(list){return '<div class="frames">'+list.map(frame).join('')+'</div>'}
function closet(i){return products.filter(p=>p.real&&owner(p)===i)}
function profile(i){
const o=owners[i]
return `<a href="#seller-${i}" class="profile">${portrait(i)}<div><strong>${o.name}</strong><br>${sellerType(o)}<br>Москва · м. ${o.metro}</div><div>В продаже <b>${closet(i).length}</b><br>Продано <b>${o.sold}</b></div></a>`
}
function poster(i){
 const e=books.get(i)
 return `<a class="poster" href="#book-${i}" aria-label="${encode([e.title,e.date].filter(Boolean).join(", "))}">${coverArt(e,location.hash==="#books"&&(e.crop?.zoom||1)<=1.25?gridPhoto(img(e.cover)):img(e.cover),encode)}</a>`
}
function eventSale(ids,items){
 const picks=items.map(id=>byId('live'+id)).filter(p=>p?.status==='live')
 return picks.length?'<section class="event-sale"><h2>К этому дресс-коду</h2>'+frames(picks)+'</section>':''
}
function drawFilm(list,filtered){
let route=(history.state?.from||location.hash).slice(1).split('/')[0]||'feed',i=Number(route.split('-')[1]),feed=['feed','saved','archive','inspo','finds'].includes(route)||/^(find|item|pin)-/.test(route)
if((!site.showBooks&&route.startsWith('book'))||(!site.showPeople&&['people','private'].includes(route))){
 history.replaceState(null,'','#feed');return drawFilm(list,filtered)
}
if(!feed&&!['books','people','private','finds'].includes(route)&&!(route.startsWith('book-')&&books.get(i))&&!(route.startsWith('seller-')&&owners[i]?.real)){
 history.replaceState(null,'',route.startsWith('seller-')?'#people':'#feed')
 return drawFilm(list,filtered)
}
if(!sort){const subset=new Set(list);list=order.filter(p=>subset.has(p))}
if(!saved)list=list.filter(inMode)
if(!saved&&!inspo&&!archive&&!sort)list.sort((a,b)=>Number(!!b.real)-Number(!!a.real))
if(!saved&&inspo&&!archive){
 const seen=new Set()
 list=list.filter(p=>{
  const key=p.source?.startsWith('https://i.pinimg.com/')?p.source.split('/').pop():p.image
  if(seen.has(key)||seen.has(p.image))return false
  seen.add(key);seen.add(p.image);return true
 })
}
$('#invite').hidden=!feed||route==='finds'||saved||!site.showInvite
$('#modes').hidden=!feed||route==='finds'||saved
$('#modes').children[1].hidden=!site.showPins
Array.from($('#modes').children).forEach((button,n)=>{
 const selected=n===(archive?2:inspo?1:0)
 button.classList.toggle('chosen',selected)
 button.setAttribute('aria-pressed',selected)
})
$('nav').hidden=!feed
$('#mast').hidden=!feed||route==='finds'||!site.showTitle||saved||!!query
$('.bar').hidden=!feed
$('[data-do=filter]').hidden=inspo
$$('.tabs a').forEach((a,n)=>a.classList.toggle('chosen',n===(route==='finds'?2:feed?0:route.startsWith('book')?3:route==='finds'?2:1)))
const main=$('main')
if(route==='books')main.innerHTML='<div class="posters">'+[...books.keys()].map(poster).join('')+'</div>'
else if(route.startsWith('book-')&&books.get(i)){
const {tag,desc,sets,items}=books.get(i)
const e=books.get(i),ids=[...new Set(sets.flat())].filter((id,j,arr)=>arr.findIndex(k=>byId(k)?.image===byId(id)?.image)===j)
const outfits=looks(e)
main.innerHTML=`<div class="spread">${poster(i)}<div><a href="#books">← Все дресс-коды</a><h1>${encode(tag)}</h1><p style="white-space:pre-line">${encode(desc)}</p>${guide(e)}${board(i)}<button data-share>Скопировать ссылку →</button></div></div>${outfits}${eventSale(ids,items)}<h2 class="refsTitle">Вдохновение</h2>${frames(ids.map(byId).filter(p=>p&&!p.find))}`
}else if(route==='people'||route==='private'){
 const shops=route==='people'
 const profiles=owners.map((o,n)=>o?.real&&(o.kind==='store')===shops?profile(n):'').join('')
 main.innerHTML=`<div class="combo"><a class="${shops?'chosen':''}" href="#people">Винтажки</a><a class="${shops?'':'chosen'}" href="#private">Частные продавцы</a></div>`+(profiles?'<div class="people">'+profiles+'</div>':`<div class="empty">${shops?'Здесь появятся винтажные магазины Москвы.':'Пока нет частных объявлений.'}<br><a href="https://t.me/connectedstuff_bot?start=sell">${shops?'Добавить магазин':'Предложить вещь'} →</a></div>`)
}
else if(route.startsWith('seller-')&&owners[i]?.real)main.innerHTML=`<div class="bio"><a href="${owners[i].kind==='store'?'#people':'#private'}">← ${owners[i].kind==='store'?'Продавцы':'Частные продавцы'}</a>${profile(i)}<p>${owners[i].bio}</p><small>Продажи отмечает продавец.</small><br><button data-share>Скопировать ссылку →</button></div>${frames(closet(i))}`
else{
selectFolder()
const missing=saved?favs.filter(id=>!byId(id)):[]
const favoriteAction=favs.length?'<button data-do="clearFavorites">Очистить всё</button>':clearedFavorites?'<button data-do="undoFavorites">Отменить очистку</button>':''
const reset=query||filtered?'<button data-do="home">Сбросить ×</button>':''
$('.summary').innerHTML=`<strong>${saved?'Избранное':query?'Поиск':archive&&!cat?'Продано':groups[cat]} <small>${list.length+missing.length}</small></strong>${saved?favoriteAction:reset}`

main.innerHTML=(saved?'<p class="memory">Избранное остаётся только в этом браузере без ограничения по времени. При очистке данных сайта или закрытии приватного окна оно исчезнет. Сердце считает одно добавление вещи за 24 часа в этом браузере. Убрать и вернуть вещь можно сразу. Счётчик при удалении не уменьшается.</p>':route==='finds'?'<p class="memory">Находки CONNECTED · вещи в других магазинах и на площадках</p>':'')+(missing.length?'<div class="memory">Больше недоступно · '+missing.length+' <button class="shareLink" data-do="forgetHidden">Убрать из избранного</button></div>':'')+(list.length||missing.length?frames(list):(!archive&&!inspo&&!saved&&!filtered&&!cat&&!query?'<div class=empty>'+encode(site.empty)+' <a href=/sell>Предложить вещь →</a></div>':`<div class="empty">${filtered||query?'Ничего не найдено':saved?'Здесь пока нет сохранённых вещей':archive?'Здесь появятся проданные вещи с разрешения продавцов.':'В этой папке пока пусто'}<br><button class="primary" data-do="home">Все вещи</button></div>`))
}
if(route.startsWith('book')){fitCovers();coverFonts.then(fitCovers)}
}
$('button[data-do=view]').innerHTML=icon('grid')
actions.forgetHidden=()=>updateFavorites(favs.filter(byId))
actions.view=()=>{dense=!dense;$('button[data-do=view]').setAttribute('aria-pressed',dense);document.body.classList.toggle('dense',dense)}
function navigate(){
 const route=history.state?.from||location.hash
 archive=route==='#archive';inspo=route==='#inspo'&&site.showPins;saved=route==='#saved'
 clearedFavorites=null;dialog.close();cat=0;query='';resetFilters();restoreFeed();render()
 scrollTo(0,history.state?.top||0)
}
window.addEventListener('hashchange',()=>{if(window.readyFilm)navigate()})
document.addEventListener('click',async e=>{
const b=e.target.closest('button,a')
if(!b)return
if(b.hasAttribute('data-share')){
try{await navigator.clipboard.writeText(location.origin+location.pathname+(dialog.open&&current?itemHash(current):location.hash));b.textContent='Ссылка скопирована ✓'}catch{prompt('Ссылка',location.href)}
}
if(b.hash===location.hash&&dialog.open)dialog.close()
})


$('.tabs a[href="#feed"]').addEventListener('click',e=>{
 if(!location.hash||location.hash==='#feed'){e.preventDefault();archive=false;home()}
})
