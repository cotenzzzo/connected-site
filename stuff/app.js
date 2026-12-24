const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const icons={menu:'M2 8h20M2 16h20',search:'M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6',heart:'M12 21 3.6 12.6C-2 6.5 6-1 12 6.5 18-1 26 6.5 20.4 12.6Z',plus:'M12 3v18M3 12h18',filter:'M2 7h5m4 0h11M2 17h11m4 0h5M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',rows:'M2 5h20M2 12h20M2 19h20'}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
$$('i').forEach(el=>el.innerHTML=icon(el.id))
const groups=['Все вещи','Куртки','Верх','Низ','Сумки','Обувь','Аксессуары','Комплекты']
const products=[], film=true, fitting=true
let angle=0
const money=n=>n.toLocaleString('ru-RU')+' ₽',img=(id,n=0)=>{const p=products.find(p=>p.id==id);return p.real?stuffMedia+''+p.images[n]:p.find&&p.gallery?.length?p.gallery[n]||p.image:p.image}
let favs=[]
try{const ids=JSON.parse(localStorage.pinsFav||'[]');if(Array.isArray(ids))favs=ids}catch{}
let cat=0,grid=false,saved=false,query='',sizes=[],max=1000000,sort='',current,photo=0
const dialog=$('dialog'),article=$('article')
let clearedFavorites=null
const heartLabel=liked=>liked?'Убрать из избранного':'В избранное'
function heart(id){
 const liked=favs.includes(id)
 return `<button aria-label="${heartLabel(liked)}" aria-pressed="${liked}" class="like" data-like="${id}" title="Добавлений в избранное за всё время — ${Number(totals[id])||0}">${icon('heart')}<i>${Number(totals[id])||''}</i></button>`
}
function updateFavorites(ids){
 for(const id of new Set([...favs,...ids]))if(favs.includes(id)!==ids.includes(id))record(byId(id),ids.includes(id)?"like":"unlike")
 favs=ids
 try{localStorage.pinsFav=JSON.stringify(favs)}catch{alert("Браузер не сохраняет избранное. Оно доступно только до закрытия страницы.")}
 $$('[data-like]').forEach(button=>{
  const liked=favs.includes(button.dataset.like)
  button.setAttribute('aria-pressed',liked)
  button.setAttribute('aria-label',heartLabel(liked))
 })
 $('header b').textContent='('+favs.length+')'
 if(saved)render()
}
let facets={},minPrice=0,archive=location.hash==='#archive'
function resetFilters(){facets={};sizes=[];max=1000000;minPrice=0;sort=''}
const normalized=v=>String(v||'').trim().toLocaleLowerCase('ru').replaceAll('ё','е').replace(/\s+/g,' ')
const match=(p,q)=>{
 const haystack=normalized([p.brand,p.name,groups[p.c],p.size,...colorOptions(p),p.description,p.metro,p.seller,p.num,...Object.values(p.meta||{})].join(' '))
 return normalized(q).split(' ').every(word=>haystack.includes(word))
}
const facetLabels={availability:'Доступность',sourceKind:'Кто предлагает',type:'Тип вещи',brand:'Бренд',color:'Цвет',state:'Состояние',fit:'Посадка',material:'Материал',metro:'Метро',delivery:'Передача'}
function facetValue(p,k){
 if(k==='sourceKind')return p.find?'Находки':p.kind==='store'?'Винтажный магазин':p.kind==='person'?'Частный продавец':''
 if(k==='availability')return p.status==='reserved'?'В брони':p.status==='live'?'Свободно':p.find?'У бренда':''
 if(k==='brand'&&p.find)return p.brand
 if(k==='metro'||k==='state')return p[k]||''
 return p.meta?.[k]||''
}
function sizeOptions(p){
 if(p.stock?.length)return p.stock.map(v=>encode(v.size))
 if(!p.find)return [p.size]
 const scale=['XXS','XS','S','M','L','XL','XXL','XXXL']
 return p.size.split(/[,;]/).flatMap(s=>{
  s=s.trim()
  const pair=s.toUpperCase().replace(/^ОТ\s+/, '').replace(/\s+ДО\s+/,'–').split(/\s*[-–—]\s*/)
  if(pair.length===2){
   const [a,b]=pair.map(v=>scale.indexOf(v))
   if(a>=0&&b>=a)return scale.slice(a,b+1)
  }
  return [s]
 })
}
function colorOptions(p){
 if(p.stock?.length)return p.stock.map(v=>encode(v.color)).filter(Boolean)
 if(p.find)return (p.colors||'').split(/[,;]/).map(c=>encode(c.trim())).filter(Boolean)
 return [facetValue(p,'color')].filter(Boolean)
}
function fitsVariant(v,selected,colour){
 return (!selected.length||selected.includes(encode(v.size)))&&(!colour||normalized(encode(v.color))===colour)
}
function hits(p,values,selected){
 if(p.stock?.length){
  if(!p.stock.some(v=>fitsVariant(v,selected,values.color)))return false
 }else{
  if(selected.length&&!sizeOptions(p).some(s=>selected.includes(s)))return false
  if(values.color&&!colorOptions(p).some(c=>normalized(c)===values.color))return false
 }

 return Object.entries(values).every(([k,v])=>{
  if(k==='color')return true
  const field=normalized(facetValue(p,k))
  return field===v||(k==='delivery'&&field==='встреча и доставка'&&['встреча','доставка'].includes(v))
 })
}
function findPrice(p){
 return p.find&&!p.price?(/^https:\/\/(?:[\w-]+\.)*avito\.ru\//i.test(p.shop)?'Цена в объявлении':'Цена у бренда'):(p.find&&p.priceFrom?'от ':'')+money(p.price)
}
function withinPrice(p,lo,hi){
 return p.find&&!p.price?lo===0&&hi===1000000:p.price>=lo&&p.price<=hi
}
function filters(){
 if(inspo)return
 const available=products.filter(p=>(saved?favs.includes(p.id):inMode(p))&&(!cat||cat===p.c)&&match(p,query))
 const options=[...new Set([...available.flatMap(sizeOptions).filter(v=>v&&v!=='—'),...sizes])]
 const ordered=['XXS','XS','S','M','L','XL','XXL','OS']
 const rank=x=>ordered.includes(x)?ordered.indexOf(x):ordered.length
 options.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b,'ru',{numeric:true}))
 const selects=Object.entries(facetLabels).map(([k,label])=>{
  const choices=new Map()
  for(const p of available)for(const v of k==='color'?colorOptions(p):[facetValue(p,k)])if(v)choices.set(normalized(v),v)
  if(facets[k]&&!choices.has(facets[k]))choices.set(facets[k],facets[k])
  if(!choices.size)return ''
  return '<label>'+label+'<select name="'+k+'"><option value="">Все варианты</option>'+[...choices].sort((a,b)=>a[0].localeCompare(b[0],'ru')).map(([v,title])=>`<option value="${encode(v)}" ${facets[k]===v?'selected':''}>${title}</option>`).join('')+'</select></label>'
 }).join('')
 openPanel(`<h2>Фильтры</h2><form class="refine">
 <label>Сортировка<select name="sort"><option value="">${archive?'Недавно проданы':inspo?'Выбор редакции':'Сначала новые'}</option><option value="1">Сначала дешевле</option><option value="-1">Сначала дороже</option><option value="old">Сначала старые</option></select></label>
 <div class="prices"><label>Цена от, ₽<input type="number" name="low" min="0" max="1000000" placeholder="0" value="${minPrice||''}"></label><label>До, ₽<input name="price" type="number" min="0" max="1000000" placeholder="Без лимита" value="${max===1000000?'':max}"></label></div>
 ${options.length?(cat===site.other?'Формат или габариты':'Размер'):''}<div class="sizes">${options.map((s,i)=>`<label><input type="checkbox" name="size" value="${i}" ${sizes.includes(s)?'checked':''}>${s}</label>`).join('')}</div>
 ${selects}<div class="apply"><button class="primary">Показать</button><button class="reset" type="button" data-do="clear">Сбросить фильтры</button></div></form>`)
 const form=$('.refine')
 form.elements.sort.value=sort
 function update(){
  const fd=new FormData(form)
  const lo=Number(fd.get('low')),hi=Number(fd.get('price')||1000000)
  const values=Object.fromEntries(Object.keys(facetLabels).filter(k=>fd.get(k)).map(k=>[k,fd.get(k)]))
  const chosen=fd.getAll('size').map(i=>options[i])
  const count=available.filter(p=>withinPrice(p,lo,hi)&&hits(p,values,chosen)).length
  form.elements.price.setCustomValidity(lo>hi?'Верхняя граница меньше нижней':'')
  $('.apply .primary').textContent=lo>hi?'Проверь диапазон цены':'Показать · '+count
  return {lo,hi,values,chosen}
 }
 form.oninput=update;update()
 form.onsubmit=e=>{
  e.preventDefault()
  const {lo,hi,values,chosen}=update()
  if(lo>hi)return
  minPrice=lo;max=hi;sizes=chosen;facets=values;sort=form.elements.sort.value
  dialog.close();render();$('.bar').scrollIntoView({block:'nearest'})
 }
}
function render(){angle=0;
if(film && !window.readyFilm)return
$('header b').textContent='('+favs.length+')'
const filtered=minPrice||Object.keys(facets).length||sizes.length||max<1000000||sort
$('#filter+span').textContent=filtered?'Фильтры •':'Фильтры'
$('#filter').style.color=filtered?'#e21c16':''
let list=products.filter(p=>(!cat||cat===p.c)&&(!saved||favs.includes(p.id))&&match(p,query)&&withinPrice(p,minPrice,max)&&hits(p,facets,sizes))
if(sort==='old')list.sort((a,b)=>(a.date||0)-(b.date||0)||a.id.localeCompare(b.id))
else if(sort)list.sort((a,b)=>Number(!!(a.find&&!a.price))-Number(!!(b.find&&!b.price))||(a.price-b.price)*Number(sort))
drawFilm(list,filtered);rememberFeed()
}
function openPanel(html,type=''){
dialog.className=type;article.innerHTML=html
if(!dialog.open)dialog.showModal()
dialog.scrollTop=0;shareControl()
if((type==='detail'||type==='zoom')&&current?.photos>1&&article.querySelector('[data-do="zoom"],[data-do="unzoom"]')){
 const box=article.querySelector('.gallery')||article
 if(type==='zoom')box.insertAdjacentHTML('beforeend','<button data-photo="-1" aria-label="Предыдущее фото">‹</button><button data-photo="1" aria-label="Следующее фото">›</button>')
 box.insertAdjacentHTML('beforeend','<span class="photoCount" aria-live="polite"></span>')
 turnPhoto(photo)
}
}
function home(n=0){
 const dest=archive?'#archive':inspo?'#inspo':location.hash==='#finds'&&n?'#finds':'#feed'
 if(location.hash!==dest)history.pushState(null,'',dest)
 cat=n;saved=false;clearedFavorites=null;query='';resetFilters();grid=false;dialog.close();render();scrollTo(0,0)
}
render()
function detail(p,n=0){
 if(!p)return
 if(!dialog.open||current?.id!==p.id||!['detail','zoom'].includes(dialog.className))record(p,'view')
 showLink(p)
 if(p.inactive){current=p;return openPanel('<div class="info"><h2>'+p.name+'</h2>'+heart(p.id)+'<p>Снято с продажи</p><button class="primary" data-do="similar">Похожие вещи</button></div>','detail')}
 if(inspo&&p.find){current=p;return openPanel('<div class="gallery"><img class="big" src="'+p.image+'"></div><div class="info">'+heart(p.id)+'<h2>Вдохновение</h2></div>','detail')}
if(p.find){
 const instagram=/^https:\/\/(?:[\w-]+\.)*instagram\.com\//i.test(p.shop)
 current=p;photo=(n+p.photos)%p.photos
 return openPanel(`<div class="gallery onform"><img class="big" data-do="zoom" alt="${p.name}" src="${img(p.id,photo)}">
 ${p.photos>1?`<button data-photo="-1" aria-label="Назад">‹</button><button data-photo="+1" aria-label="Далее">›</button>
 <div class="thumbs">${p.gallery.map((src,i)=>`<button data-n="${i}" class="${i===photo?'selected':''}"><img src="${gridPhoto(src)}" alt="Фото ${i+1}"></button>`).join('')}</div>`:''}</div>
 <div class="info">${heart(p.id)}<h2>${p.name}</h2><small>Находка CONNECTED · ${p.brand}</small><h3>${findPrice(p)}</h3>
 <p>${p.size&&p.size!=='—'?'Размеры · '+p.size:'Размеры уточняй на сайте'}${p.colors?'<br>Цвета · '+encode(p.colors):''}</p>
 ${p.comment?'<details><summary>Подробнее о вещи</summary><p style="white-space:pre-line">'+encode(p.comment)+'</p></details>':''}<p class="muted">${p.price?'Цена и наличие могут измениться.':'Уточни цену и наличие на сайте.'}</p>
 <a class="primary chat" href="${encode(p.shop)}" target="_blank" rel="noopener noreferrer">${instagram?'Открыть пост в Instagram':/(^|\.)avito\.ru$/.test(new URL(p.shop).hostname)?'Открыть на Авито':'Перейти в магазин'} →</a></div>`,'detail')
}
if(p.sold)return archiveDetail(p)
if(p.real)return liveDetail(p,n)
current=p;const count=p.photos||3;photo=(n+count)%count
openPanel(`<div class="gallery ${p.look||p.source?'onform':''}"><img class="big" data-do="zoom" alt="${p.name}" src="${img(p.id,photo)}"><div class="sources"><a ${p.source?"":"hidden"} target="_blank" rel="noopener" href="${p.source}">Оригинал →</a><a ${p.board?"":"hidden"} target="_blank" rel="noopener" href="${p.board}">Доска Pinterest →</a></div></div>
<div class="info">${heart(p.id)}<h2>${p.brand}</h2><small>Идея для образа · вещь не продаётся</small>
${film?sellerRow(p):""}<a class="primary chat" href="https://t.me/connectedstuff_bot?start=sell">Предложить похожую вещь →</a>
</div>`,'detail')
}
function search(){
openPanel('<h2>Поиск</h2><form><input type="search" placeholder="Бренд или вещь" aria-label="Запрос"><button class="primary">Показать все результаты</button></form><div id="matches"></div>')
const input=$('article input')
input.value=query;input.focus()
input.oninput=()=>{
let found=products.filter(inMode).filter(p=>match(p,input.value))
$('#matches').innerHTML=found.slice(0,7).map(p=>`<button class="line" data-id="${p.id}"><img src="${img(p.id)}"><span>${p.name}<small>${groups[p.c]}${inspo||p.size==="—"?"":" · "+p.size}</small></span>${inspo?"":findPrice(p)}</button>`).join('')||'<p>Ничего не найдено</p>'
$('article form button').textContent='Все результаты ('+found.length+')'
}
input.oninput()
$('article form').onsubmit=e=>{e.preventDefault();dialog.close();cat=0;resetFilters();query=input.value.trim();grid=true;if(!['#inspo','#archive','#finds','#feed'].includes(location.hash)){saved=false;history.pushState(null,'','#feed')}render()}
}
function sell(){location.href='https://t.me/connectedstuff_bot?start=sell'}
const actions={
menu:()=>openPanel('<h2>Меню</h2><a class="line" href="/stuff/mechanics.html">Как это работает →</a>'+groups.map((g,i)=>`<button class="line" data-cat="${i}">${g} <span></span>→</button>`).join('')+'<button class="line" data-do="about">О проекте →</button><button class="primary" data-do="sell">Предложить вещь</button>'),
about:()=>openPanel('<h2>R&B Stuff</h2><p>Небольшая подборка винтажа в Москве. Ищем вещи, которые хочется носить ещё десять лет.</p><h3>Как купить?</h3><p>Откройте карточку и посмотрите фото. Напишите владельцу, уточните замеры и договоритесь о встрече. Мы не принимаем платежи и не берём комиссию.</p><h3>Как продать?</h3><p>Пришлите фото, описание и контакт. Редакция вручную отбирает вещи и готовит обложки. После продажи сообщите нам, чтобы мы сняли объявление.</p><p class="muted">Демонстрационная подборка. В разделе «Вдохновение» — примеры с Pinterest. Купить можно только вещи продавцов в разделе «В продаже». <a href="/stuff/rules.html">Правила</a></p><button class="primary" data-do="sell">Предложить вещь</button>'),
home:()=>{archive=false;inspo=false;home()},search,filter:filters,sell,
clear:()=>{resetFilters();dialog.close();render()},
fav:()=>{location.hash='saved'},
view:()=>{let wasGrid=grid||cat||saved||query||sizes.length||max<1000000||sort;home();grid=!wasGrid;render()},
close:()=>dialog.close(),
unzoom:()=>detail(current,photo),
clearFavorites:()=>{
 if(!saved||!favs.length)return
 clearedFavorites=favs
 cat=0;resetFilters()
 updateFavorites([])
},
undoFavorites:()=>{
 if(!saved||!clearedFavorites)return
 const restore=clearedFavorites
 clearedFavorites=null
 updateFavorites(restore)
},
shop:()=>{archive=false;inspo=false;home()},
zoom:()=>openPanel(`<img data-do="unzoom" alt="${current.name}" src="${img(current.id,photo)}">`,'zoom'),
}
document.addEventListener('click',e=>{
if(e.target===dialog){dialog.close();return}
let b=e.target.closest('button,[data-do]');if(!b)return
const d=b.dataset
if(d.do&&actions[d.do])actions[d.do]()
if(d.cat!==undefined){
 if(b.closest('#cats')){cat=+d.cat;render()}else home(+d.cat)
}
if(d.angle!==undefined){
angle=+d.angle
$$('[data-angle]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.angle===angle))
$$('.fitting .look img').forEach(x=>x.src=img(x.closest('button').dataset.id,angle))
}
if(d.id)detail(byId(d.id),b.closest('.fitting')?angle:0)
if(d.photo)turnPhoto(photo+Number(d.photo))
if(d.n!==undefined)turnPhoto(+d.n)
if(d.like){
 clearedFavorites=null
 updateFavorites(favs.includes(d.like)?favs.filter(x=>x!==d.like):[...favs,d.like])
}
if(d.step){
const row=b.closest('section').querySelector('.row'),end=row.scrollWidth-row.clientWidth,step=+d.step
row.scrollTo({left:step>0&&row.scrollLeft>=end-2?0:step<0&&row.scrollLeft<2?end:row.scrollLeft+step*row.firstChild.offsetWidth*Math.max(1,Math.floor(row.clientWidth/row.firstChild.offsetWidth)),behavior:'smooth'})
}
})
document.addEventListener('keydown',e=>{
if(dialog.open&&!e.target.closest('select,input,textarea')&&['ArrowRight','ArrowLeft'].includes(e.key))turnPhoto(photo+(e.key==='ArrowRight'?1:-1))
})

function turnPhoto(n){
 const counter=article.querySelector('.photoCount')
 if(!counter)return
 photo=(n+current.photos)%current.photos
 const image=article.querySelector('[data-do="zoom"],[data-do="unzoom"]')
 image.src=img(current.id,photo)
 counter.textContent=(photo+1)+' / '+current.photos
 for(const thumb of article.querySelectorAll('.thumbs [data-n]')){
  const active=+thumb.dataset.n===photo
  thumb.classList.toggle('selected',active)
  thumb.setAttribute('aria-pressed',String(active))
  if(active&&thumb.parentElement.scrollWidth>thumb.parentElement.clientWidth){
   const strip=thumb.parentElement
   strip.scrollLeft+=thumb.getBoundingClientRect().left-strip.getBoundingClientRect().left-strip.clientWidth/2+thumb.offsetWidth/2
  }
 }
}
let swipeStart
article.addEventListener('touchstart',e=>{
 swipeStart=e.touches.length===1&&article.querySelector('.photoCount')&&e.target.matches('.big,[data-do="unzoom"]')?e.touches[0]:null
},{passive:true})
article.addEventListener('touchcancel',()=>{swipeStart=null})
article.addEventListener('touchend',e=>{
 const start=swipeStart;swipeStart=null
 if(!start||e.touches.length)return
 const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
 if(Math.abs(dx)<32||Math.abs(dx)<1.4*Math.abs(dy))return
 if(e.cancelable)e.preventDefault()
 turnPhoto(photo+(dx<0?1:-1))
},{passive:false})
