function rememberFeed(){
 if(!window.readyFilm||!['','#feed','#archive','#inspo','#saved','#finds'].includes(location.hash))return
 const context={cat,query,sizes,max,minPrice,sort,facets,dense}
 history.replaceState({...history.state,context},'',location.href)
}
function restoreFeed(){
 const c=history.state?.context
 if(!c)return
 ;({cat,query,sizes,max,minPrice,sort,facets,dense}=c)
 document.body.classList.toggle('dense',dense)
 $('button[data-do=view]').setAttribute('aria-pressed',dense)
}
function itemHash(p){return p.real||p.sold?'#item-'+p.num:p.find?'#find-'+p.id:'#pin-'+p.id}
function showLink(p){
 if(location.hash===itemHash(p))return
 history.replaceState({...history.state,top:scrollY},'',location.href)
 history.pushState({from:location.hash||'#feed',context:history.state?.context,top:scrollY},'',itemHash(p))
}
function shareControl(){
 if(dialog.className!=='detail'||current?.sold)return
 $('.info').insertAdjacentHTML('beforeend','<button class="shareLink" data-share>Скопировать ссылку →</button>')
 const action=$('.info .chat')
 if(action&&(current?.real||current?.find)&&action.href.startsWith('https://')){
  const item=current
  const button=document.createElement('button')
  button.className=action.className
  button.dataset.destination=action.href
  button.textContent=action.textContent
  button.onclick=()=>beforeLeaving(button,item)
  const report=document.createElement('a')
  report.className='shareLink'
  report.href='https://t.me/'+site.contact+'?text='+encodeURIComponent('Хочу сообщить о проблеме с вещью '+stuffHome+itemHash(item)+' — ')
  report.textContent='Сообщить о проблеме'
  report.target='_blank';report.rel='noopener noreferrer'
  $('.info').append(report)
  action.replaceWith(button)
 }
}
function beforeLeaving(button,item){
 const url=new URL(button.dataset.destination)
 const modal=document.createElement('dialog')
 modal.className='exitNotice'
 modal.setAttribute('aria-labelledby','exitTitle')
 modal.innerHTML=`<small></small><h2 id="exitTitle">Перед переходом</h2>
 <p>${item.find?'Это находка редакции на стороннем сайте. Мы не проверяли продавца лично.':'Мы просматриваем заявки и объявления перед публикацией. Это не гарантирует надёжность продавца.'}</p>
 <p>За описание, подлинность и передачу вещи отвечает продавец. CONNECTED не принимает оплату и не участвует в сделке.</p>
 <p><b>Проверь вещь до оплаты.</b> Не отправляй предоплату незнакомым людям, не сообщай коды из СМС и не открывай ссылки на оплату или доставку из чата.</p>
 <a href="/stuff/rules.html" target="_blank" rel="noopener noreferrer">Правила и жалобы ↗</a>
 <a class="primary" target="_blank" rel="noopener noreferrer"></a><button autofocus>Вернуться к вещи</button>`
 modal.querySelector('small').textContent=url.hostname
 const next=modal.querySelector('.primary')
 next.href=url.href
 next.textContent=item.find?'Перейти в объявление ↗':'Открыть Telegram ↗'
 next.onclick=()=>{record(item,'click');modal.close()}
 modal.querySelector('button').onclick=()=>modal.close()
 modal.onclose=()=>modal.remove()
 document.body.append(modal)
 modal.showModal()
}
const totals={}
let activityQueue=Promise.resolve()
function showTotals(data){
 Object.assign(totals,data)
 document.querySelectorAll('[data-like]').forEach(b=>{
  const count=Number(totals[b.dataset.like])||0
  b.querySelector('i').textContent=count||''
  b.title='Добавлений в избранное за всё время — '+count
 })
}
function record(p,action){
 if(!p||isDraft||(!p.real&&!p.find&&!p.sold&&!['like','unlike'].includes(action)))return
 try{
 const visitor=localStorage.connectedVisitor||=crypto.randomUUID()
 const send=async()=>{
  const res=await stuffFetch('/api/activity',{method:'POST',headers:{'Content-Type':'application/json','X-Connected':'1'},keepalive:true,body:JSON.stringify({id:p.id,action,visitor})})
  if(res.ok&&['like','unlike'].includes(action)){
   const result=await res.json()
   if(Number.isInteger(result.adds))showTotals({[p.id]:result.adds})
  }
 }
 if(['like','unlike'].includes(action))activityQueue=activityQueue.then(send).catch(()=>{})
 else send().catch(()=>{})
 }catch{}
}
function guide(e){
 const source=e.cite?'<a target="_blank" rel="noopener noreferrer" href="'+encode(e.cite)+'">Источник →</a>':''
 return e.quote||e.context?'<aside class="guide">'+(e.quote?'<q lang="en">'+encode(e.quote)+'</q>':'')+'<small>'+encode(e.artist||'')+'　'+source+'</small>'+encode(e.context||'')+'</aside>':''
}
function looks(e){
 const list=(e.looks||[]).map(l=>{
  const pieces=l.pieces.map(byId)
  if(pieces.length<2||pieces.some(p=>!p||p.inactive||(!p.find&&p.status!=='live')))return ''
  return '<section class="lookSet"><h3>'+encode(l.title)+'</h3><p>'+encode(l.note)+'</p>'+frames(pieces)+'</section>'
 }).join('')
 return list?'<section id="outfits"><h2>Собрать образ</h2>'+list+'</section>':''
}
window.addEventListener('storage',e=>{
 if(e.key==='pinsFav'||!e.key){try{const ids=JSON.parse(e.newValue||'[]');if(Array.isArray(ids)){favs=ids;render();if(dialog.open&&current&&dialog.className==='detail')detail(current,photo)}}catch{}}
})
