const encode=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function archiveDetail(p){
 current=p;photo=0
 openPanel(`<div class="gallery onform"><img class="big" data-do="zoom" alt="${p.name}" src="${p.image}"></div>
 <div class="info">${heart(p.id)}<small>Архив · Продано</small><h2>${p.name}</h2>
 <p>${[p.state,p.size==='—'?'':p.size].filter(Boolean).join(' · ')}</p><p>Цена в объявлении · ${money(p.price)}</p>
 <p class="muted">Продавец отметил «Продано» ${new Date(p.date*1000).toLocaleDateString('ru-RU')}. Эта вещь больше не продаётся.</p>
 <button class="primary" data-do="similar">В продаже · ${groups[p.c]}</button></div>`,'detail')
}
actions.similar=()=>{inspo=false;archive=false;home(current.c)}
function features(p){
 const labels={type:'Тип',brand:'Бренд',color:'Цвет',material:'Материал',fit:'Посадка',measure:'Замеры',flaws:'Дефекты',delivery:'Передача'}
 return '<dl class="features">'+Object.entries(labels).filter(([k])=>p.meta[k]).map(([k,title])=>`<div><dt>${title}</dt><dd>${p.meta[k]}</dd></div>`).join('')+'</dl>'
}
function liveDetail(p,n){
 current=p;photo=(n+p.photos)%p.photos
 const o=owners[p.sid]
 const stock=p.stock||[]
 if(!stock[p.chosen]||!fitsVariant(stock[p.chosen],sizes,facets.color))p.chosen=Math.max(0,stock.findIndex(v=>fitsVariant(v,sizes,facets.color)))
 const contact=i=>{
 const choice=stock[i]
 const size=choice?[choice.size==='—'?'':choice.size,choice.color].filter(Boolean).join(', '):p.rawSize
 const message='Привет! Интересует «'+p.raw+'» №'+p.num+' из CONNECTED'+(!size||size==='—'?'':', '+size)+', '+money(p.price)+'. Ещё в продаже? '+stuffHome+'#item-'+p.num
 return 'https://t.me/'+o.handle+'?text='+encodeURIComponent(message)
 }
 openPanel(`<div class="gallery onform"><img class="big" data-do="zoom" alt="${p.name}" src="${img(p.id,photo)}">
 ${p.photos>1?'<button data-photo="-1" aria-label="Назад">‹</button><button data-photo="+1" aria-label="Далее">›</button>':''}
 <div class="thumbs">${p.images.map((key,j)=>`<button data-n="${j}" class="${photo===j?'selected':''}"><img alt="Фото ${j+1}" src="${stuffMedia}${key}&view=grid"></button>`).join('')}</div></div>
 <div class="info">${heart(p.id)}<h2>${p.name}</h2><h3>${money(p.price)}</h3>
 ${stock.length?'<label class="chooseUnit">Размер и цвет<select id="chooseUnit">'+stock.map((v,i)=>'<option value="'+i+'" '+(i===p.chosen?'selected':'')+'>'+encode([v.size==='—'?'':v.size,v.color,v.qty+' шт.'].filter(Boolean).join(' · '))+'</option>').join('')+'</select></label>':''}
 <p>${stock.length||p.size==='—'?'':p.size+' · '}${p.state?p.state+' · ':''}м. ${o.metro}</p>${features(p)}<p style="white-space:pre-line">${p.description}</p>${sellerRow(p)}
 <p class="muted">Проверь вещь до оплаты. <a href="/stuff/rules.html" target="_blank" rel="noopener">Правила</a></p>
 ${p.status==='reserved'?`<p>Бронь до ${new Date(p.expires*1000).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})} МСК</p><button class="primary" data-do="similar">Другие вещи этой категории</button>`:`<a class="primary chat" target="_blank" rel="noopener" href="${contact(p.chosen)}">Связаться с продавцом →</a>`}</div>`,'detail')
 if($('#chooseUnit'))$('#chooseUnit').onchange=e=>{
  p.chosen=Number(e.target.value)
  if($('.info .chat'))$('.info .chat').dataset.destination=contact(p.chosen)
 }
}
$('#music button').onclick=()=>{
 const panel=$('#music div')
 if(!panel.querySelector('iframe'))panel.insertAdjacentHTML('afterbegin','<iframe title="Tenzo Vibes · Spotify" src="https://open.spotify.com/embed/playlist/'+site.playlist.split('/playlist/')[1].split('?')[0]+'?theme=0" width="100%" height="152" frameborder="0" allow="autoplay; encrypted-media; fullscreen; picture-in-picture"></iframe>')
 panel.hidden=!panel.hidden
 $('#music button').setAttribute('aria-expanded',!panel.hidden)
 $('#music button').textContent=panel.hidden?'♫   '+site.music:'×   Свернуть'
}
$('#modes').onclick=e=>{if(e.target.tagName==='BUTTON')location.hash=['feed','inspo','archive'][[...$('#modes').children].indexOf(e.target)]}
function openLink(){
 const m=location.hash.match(/^#(item|pin|find)-([a-zA-Z0-9]+)$/)
 if(!m)return
 const p=byId(m[1]==='item'?'live'+m[2]:m[2]);if(p)detail(p);else openPanel('<h2>Вещь снята с продажи</h2><button class="primary" data-do="home">В каталог</button>')
}
async function boot(){
 const r=await stuffFetch('/api/catalog')
 if(!r.ok)throw Error()
 const a=await r.json();setup(await settings)
 applyCatalog(a)
 if(!location.hash&&site.showPins&&!products.some(p=>p.real||p.find&&!p.inactive))history.replaceState(null,'','#inspo')
 if(archive)inspo=false
 window.readyFilm=true;navigate();openLink()
 window.addEventListener('hashchange',openLink)
}
let snapshot=''
function applyCatalog(a){
 for(let i=8;i<owners.length;i++)if(owners[i]?.real)delete owners[i]
 if(a.totals)showTotals(a.totals)
 snapshot=JSON.stringify(a)
 for(const list of [products,order]){
  const pins=list.filter(p=>!p.real&&!p.sold)
  list.splice(0,list.length,...pins)
 }
 owners.length=8
 const free=new Set(a.items.filter(x=>x.status==='live').map(x=>x.id))
 const real=a.items.filter(x=>!(x.status==='reserved'&&free.has(x.parent))).map(x=>{
 const sid=x.sid+8
 owners[sid]={kind:x.kind,name:encode(x.name),face:x.face,handle:x.handle,metro:encode(x.metro),bio:encode(x.bio),sold:a.sales[x.sid]||0,real:true}
 const meta=Object.fromEntries(Object.entries(x.details).map(([k,v])=>[k,encode(v)]))
 return {id:'live'+x.id,meta,kind:x.kind,seller:encode(x.name),metro:encode(x.metro),date:x.published,expires:x.expires,status:x.status,num:x.id,real:true,sid,c:x.cat,price:x.price,raw:x.title,rawSize:x.size,stock:x.stock,name:encode(x.title),brand:encode(x.title),size:encode(x.stock.length?[...new Set(x.stock.map(v=>v.size))].join(', '):x.size),state:x.state==='Не указано'?'':encode(x.state),description:encode(x.description),images:x.photos,photos:x.photos.length}
 })
 const sold=a.archive.map(x=>({id:'live'+x.id,num:x.id,sold:true,photos:1,date:x.changed,c:x.cat,name:encode(x.title),brand:encode(x.title),size:encode(x.size),state:x.state==='Не указано'?'':encode(x.state),price:x.price,image:stuffMedia+''+x.cover}))
 products.unshift(...real,...sold);order.unshift(...real,...sold)

}
let updating=false
async function refresh(){
 if(!window.readyFilm||updating||document.hidden)return
 updating=true
 try{
  const r=await stuffFetch('/api/catalog')
  if(!r.ok)return
  const data=await r.json()
  if(JSON.stringify(data)===snapshot)return
  const showing=dialog.open&&['detail','zoom'].includes(dialog.className)&&(current?.real||current?.sold)
  applyCatalog(data);render()
  if(showing&&dialog.open){
   const item=byId(current.id)
   if(item)detail(item,photo)
   else openPanel('<h2>Эта вещь уже недоступна</h2><button class="primary" data-do="home">В каталог</button>')
  }
 }catch{ /* Keep the last successful catalogue while offline. */ }
 finally{updating=false}
}
document.addEventListener('visibilitychange',refresh)
setInterval(refresh,navigator.connection?.saveData?300000:120000)
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
boot().catch(e=>{console.error(e);$('main').innerHTML='<center>Не удалось загрузить каталог. <a href="/stuff/">Повторить →</a></center>'})

dialog.addEventListener('close',()=>{
 if(dialog.open||!/^#(item|pin|find)-/.test(location.hash))return
 const st=history.state
 if(st?.from){history.back();return}
 history.replaceState(null,'','#feed');navigate()
})
