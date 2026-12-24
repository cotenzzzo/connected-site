const check=(name,text)=>`<label><input type="checkbox" required name="${name}" value="yes">${text}</label>`
async function preparePhotos(input,files,apply){
 const error=$('#error'),form=input.form,submit=form.querySelector('button[type=submit]')
 const label=submit.textContent
 error.textContent=''
 submit.disabled=true
 const inputs=[...form.querySelectorAll('input[type=file]')]
 inputs.forEach(el=>el.disabled=true)
 try{
  const copies=[]
  for(const file of files){
   submit.textContent='Готовим фото '+(copies.length+1)+' из '+files.length+'…'
   copies.push(await stuffPhoto(file))
  }
  apply(copies)
 }catch(e){error.textContent=e.message}
 finally{
  inputs.forEach(el=>el.disabled=false)
  submit.textContent=label;submit.disabled=false
 }
}
function upload(field,min,max){
 const input=$('[name='+field+']'),files=[]
 input.required=false
 input.onchange=()=>{
  const added=Array.from(input.files);input.value=''
  if(!added.length)return
  if(added.length+files.length>max){$('#error').textContent='Можно добавить до '+max+' фото. Убери лишнее и попробуй снова.';return}
  preparePhotos(input,added,copies=>{files.push(...copies);show()})
 }
 function show(){
  input.setCustomValidity(files.length<min?'Добавь хотя бы одно фото.':'')
  $('.pics').replaceChildren(...files.map((f,i)=>{
   const b=document.createElement('button');b.type='button';b.title='Удалить фото';const im=new Image();im.src=URL.createObjectURL(f);im.onload=()=>URL.revokeObjectURL(im.src);b.append(im);b.onclick=()=>{files.splice(i,1);show()};return b}))
 }
 show()
 return files
}
const field=(name,label,opts='required maxlength="90"')=>`<label>${label}<input name="${name}" ${opts}></label>`
const pics=(name,label)=>`<label>${label}<input type=file name="${name}" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" required></label><div class="pics"></div><small>Нажми на фото, чтобы убрать. JPG, PNG, WebP или HEIC. Большие фото уменьшим сами.</small>`
const instagramField=field('instagram','Instagram · только для редакции','required maxlength="500" autocapitalize="none" spellcheck="false" placeholder="@ник или ссылка на профиль"')+'<small>Instagram видим только мы. Покупатели смогут написать тебе в Telegram.</small>'
async function init(){
 const config=await settings;cats.splice(0,cats.length,...config.categories.map(esc))
 const editorId=new URLSearchParams(location.search).get('editor')
 if(editorId){
  const seller=(await api('sellers')).find(x=>String(x.id)===editorId)
  if(!seller)throw Error('Анкета не найдена')
  $('header a:last-child').href='/admin/stuff/';$('header a:last-child').textContent='В редакцию'
  item({metro:seller.metro,name:seller.name+' · @'+seller.handle,items:[],editorId},config);return
 }
 let token=location.hash.slice(1).split(/[&#]/)[0];history.replaceState(null,'',location.pathname)
 if(token&&!token.startsWith("tgWebApp"))await api('start',new URLSearchParamsForm(token))
 let a=await api('me')
 if(!a.signed&&a.preview){await api('start',new FormData());a=await api('me')}
 if(!a.signed&&!a.bot){main.innerHTML="<h1>Скоро откроем прием вещей</h1><a href='/stuff/'>В каталог</a>";return}
 if(!a.signed){main.innerHTML=`<h1>Хочу продать</h1><p>Открой бота и нажми «Заполнить профиль». Если есть кодовое слово, отправь его в чат. Без кода тоже можно.</p><a class="cta" href="https://t.me/${a.bot}?start=site">Открыть Telegram ↗</a>`;return}
 if(a.needs_instagram){
 main.innerHTML=`<h1>Дополни профиль</h1><form>${instagramField}${check('consent','Разрешаю использовать мой Instagram для проверки анкеты редакцией.')}<button type="submit">Продолжить →</button></form>`
 form(async fd=>{await api('instagram',fd);await init()});return
 }
 const hint={pending:a.name?'Код на проверке. Можешь добавлять вещи.':'Код сохранён. Заполни профиль, чтобы мы проверили заявку.',declined:'Статус друга не подтверждён. Действуют обычные условия.'}[a.codeStatus]
 const invite=()=>{
  if(hint)main.querySelector('h1').insertAdjacentHTML('afterend','<p class="note">'+hint+'</p>')
  if(a.preview&&a.codeStatus==='none'){
   main.querySelector('h1').insertAdjacentHTML('afterend','<div class="note">Тест вместо сообщения боту · по желанию<input id="word" placeholder="Кодовое слово"><button type="button" id="sendWord">Проверить код</button></div>')
   $('#sendWord').onclick=async()=>{await api('test-code',{word:$('#word').value});$('#sendWord').parentNode.textContent=a.name?'Код на проверке':'Код сохранён. Заполни профиль.'}
  }
 }
 if(a.name){item(a,config);invite();return}
 main.innerHTML=`<div class="blue">01 / 02 · ПРОФИЛЬ ПРОДАВЦА</div><h1>Давай знакомиться</h1><p>Мы запускаем эксперимент. Первый месяц с публикации первой вещи — бесплатно. Если условия изменятся, сначала обсудим их с тобой. Автоматических списаний нет.</p><p>Заполни профиль один раз. Дальше будешь добавлять только вещи. <a href="/stuff/mechanics.html">Как это работает</a></p>${a.preview?'<div class="note">Закрытый тест. Данные сохраняются на сервере. Используй тестовые фото и контакт.</div>':''}
 <form><label>Кто предлагает вещь?<select name="kind"><option value="person">Частный продавец</option><option value="store">Винтажный магазин / секонд-хенд</option></select></label>${field('name','Имя или псевдоним','required maxlength="50"')}${field('metro','Метро в Москве','required maxlength="60"')}${a.handle?'Контакт · @'+esc(a.handle):field('handle','Telegram','required pattern="@?[A-Za-z][A-Za-z0-9_]{4,31}" placeholder="@username"')}
 ${instagramField}
 <label>Пара слов о себе<textarea name="bio" maxlength="240" placeholder="Что любишь носить?"></textarea></label>
 ${pics('faces','1–4 портрета · лицо должно быть хорошо видно')}<p>В профиле покажем одно фото.</p>
 ${check('consent','Согласен на обработку анкеты и фото, в том числе на проверку Instagram редакцией.')} ${check('public','Разрешаю публиковать имя, описание, метро, Telegram и выбранный портрет. На фото я, права на публикацию у меня есть.')}
 <a href="/stuff/rules.html" target="_blank">Правила и данные</a><button type="submit">Сохранить профиль →</button></form>`
 const kind=$('[name=kind]')
 invite()
 const photo=$('[name=faces]')
 const nameLabel=$('[name=name]').parentElement.firstChild
 const consentLabel=$('[name=public]').parentElement.lastChild
 const original=consentLabel.textContent
 kind.onchange=()=>{
  const store=kind.value==='store'
  nameLabel.textContent=store?'Название магазина':'Имя или псевдоним'
  photo.parentElement.firstChild.textContent=store?'Логотип или фото магазина · 1–4 снимка':'1–4 портрета · лицо должно быть хорошо видно'
  $('[name=bio]').placeholder=store?'Что продаёте, адрес и часы работы':'Что любишь носить?'
  $('[name=bio]').parentElement.firstChild.textContent=store?'О магазине':'Пара слов о себе'
  consentLabel.textContent=store?'Я представляю магазин и разрешаю публикацию его названия, описания, метро, Telegram и выбранного изображения. У меня есть права на фото.':original
  $('[name=public]').checked=false
 }
 const faces=upload('faces',1,4)
 form(async fd=>{
  if(!faces.length)throw Error('Добавь портрет.')
  fd.delete('faces')
  faces.forEach(file=>fd.append('faces',file))
  await api('profile',fd);await init();scrollTo(0,0)
  main.insertAdjacentHTML('afterbegin','<p class="note">Профиль сохранён. Уже отправляешь фото в боте? <a href="https://t.me/connectedstuff_bot?start=sell">Вернуться к вещи →</a></p>')})
}
function URLSearchParamsForm(token){let f=new FormData();f.set('token',token);return f}
const actionsByStatus={live:['sold','reserved','archived'],reserved:['sold','live','archived'],review:['archived'],archived:['review'],sold:['hide','show','review']}
const sellerButtons={reserved:'Бронь на 24 часа',live:'Снять бронь',sold:'Продано',archived:'Снять без продажи',review:'Вернуть на проверку',hide:'Скрыть из архива',show:'Разрешаю показать в архиве'}
function sellerCard(x){
 const buttons=(actionsByStatus[x.status]||[]).filter(k=>k==='hide'?x.keep:k==='show'?!x.keep:true)
 return `<div class="card"><span>${labels[x.status]}</span><b>№${x.id} · ${esc(x.title)}</b><br>${x.price.toLocaleString('ru-RU')} ₽
 <small>Просмотры · ${x.views}　В избранном · ${x.likes}</small>
 ${x.stock?.length?'<label>Вариант<select data-pick="'+x.id+'">'+x.stock.map((v,i)=>'<option value="'+i+'">'+esc([v.size==='—'?'':v.size,v.color,v.qty+' шт.'].filter(Boolean).join(' · '))+'</option>').join('')+'</select></label>':''}
 ${x.expires?'<p>Бронь до '+new Date(x.expires*1000).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК</p>':''}
 ${x.note?'<p>Редакция · '+esc(x.note)+'</p>':''}
 ${x.status==='sold'?'<p>'+(x.keep?'В архиве без контактов.':'Снято с сайта. Можно оставить обложку и данные вещи в архиве без контактов.')+'</p>':''}
 <div class="tags">${x.status==='revision'?'<button type="button" data-change="fix" data-item="'+x.id+'">Исправить заявку</button>':''}${buttons.map(k=>`<button type="button" class="${k==='sold'?'':'light'}" data-change="${k}" data-item="${x.id}">${sellerButtons[k]}</button>`).join('')}</div></div>`
}
function item(a,configSite){
 main.innerHTML=`<div class="blue">02 / 02 · ${esc(a.name)}</div><h1>${a.items.length?'Мои вещи':'Предложить вещь'}</h1>${a.participation?'<p>'+esc(a.participation)+'</p>':''}${a.items.length?'<details open><summary>Объявления · ${a.items.length}</summary>'+a.items.map(sellerCard).join('')+'</details>':''}
 <details id="newListing" ${a.items.length?'':'open'}><summary>＋ Добавить вещь</summary><form id="listing">
 <div class="shots">${['На человеке','Деталь','Бирка','Дефект'].map((v,i)=>`<div><label class="slot"><span>＋</span><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" aria-label="${v}" data-shot="${i}"></label><strong>${v}</strong><small>${['Обложка','Ткань вблизи','Если есть','Если есть'][i]}</small></div>`).join('')}</div>
 <div id="shotHint">Добавь первые два фото. Если это предмет, покажи его целиком и вблизи. Есть пятно или дырка? Сфотографируй крупно.</div>
 ${field('title','Что это?','required maxlength="90" placeholder="Например, джерси Bulls"')}
 ${field('brand','Бренд','maxlength="65" placeholder="Если известен"')}
 <div class="pair">${field('size','Размер','maxlength="30" placeholder="M или 39"')}${field('price','Цена, ₽','type=number inputmode=numeric required min=1 max=1000000 placeholder="3 500"')}</div>
 <small id="sizeHint">Без размера? Оставь поле пустым.</small>
 <button type="button" class="light" id="moreUnits">＋ Есть ещё такие же</button>
 <div id="variantBox" hidden><p>Укажи количество для каждого размера и цвета. Цена за одну вещь. Если цена или состояние отличаются, создай другую заявку.</p>
 <div id="variants"></div><button type="button" class="light" id="addVariant">＋ Другой размер или цвет</button></div>
 <div class="place">Москва · м. ${esc(a.metro)}</div>
 <div id="proof" hidden>${check('proof','Купальник новый, с биркой и защитной наклейкой. Наклейка видна на фото детали.')}</div>
 <label><input name="keep" type="checkbox" value="yes">${a.editorId?'Продавец разрешил':'Разрешаю'} оставить обложку и данные вещи в архиве после продажи, без контактов.</label>
 ${check('rules',a.editorId?'Продавец согласен с правилами и публикацией.':'Принимаю правила, отвечаю за вещь и разрешаю публикацию фото.')}
 <button type="submit">Отправить на проверку →</button>
 <a class="fine" href="/stuff/rules.html" target="_blank">Правила · что нельзя размещать</a></form></details>`
 const variantBox=$('#variantBox'),single=$('[name=size]')
 function addVariant(x={}){
  const row=document.createElement('div')
  row.className='variantRow'
  row.innerHTML='<label>Размер<input maxlength="30" placeholder="M"></label><label>Цвет<input maxlength="35" placeholder="Чёрный"></label><label>Штук<input type="number" min="1" max="99" required inputmode="numeric"></label><button type="button" aria-label="Убрать вариант">×</button>'
  const [size,color,qty]=row.querySelectorAll('input')
  size.value=x.size==='—'?'':x.size||'';color.value=x.color||'';qty.value=x.qty||1
  row.querySelector('button').onclick=()=>{row.remove();if(!$('#variants').children.length)showVariants([])}
  $('#variants').append(row)
 }
 function showVariants(list){
  $('#variants').replaceChildren()
  variantBox.hidden=!list.length
  $('#moreUnits').hidden=!!list.length;single.parentElement.hidden=!!list.length
  $('#sizeHint').hidden=!!list.length
  list.forEach(addVariant)
 }
 $('#moreUnits').onclick=()=>showVariants([{size:single.value,qty:2}])
 $('#addVariant').onclick=()=>{
  if($('#variants').children.length>=20)throw Error('Можно указать до 20 вариантов')
  addVariant()
 }
 const cards=$('main details:not(#newListing)')
 if(cards)cards.onclick=async e=>{
  const b=e.target.closest('[data-change]');if(!b)return
  const row=a.items.find(x=>x.id===+b.dataset.item),action=b.dataset.change
  if(action==='fix'){
   $('#newListing').open=true
   const formEl=$('#listing')
   const originals=await Promise.all(row.photos.slice(0,4).map(async id=>{
    const r=await fetch(stuffMedia+''+id);if(!r.ok)throw Error('Не удалось открыть фото. Обнови страницу.')
    return new File([await r.blob()],id+'.webp',{type:'image/webp'})
   }))
   if(row.defect&&originals.length===3)originals.splice(2,0,null)
   formEl.reset()
   showVariants(row.stock||[])
   for(let i=0;i<4;i++)display(i,originals[i]||null)
   for(const k of ['title','price','size','brand'])formEl.elements[k].value=row[k]==='—'?'':row[k]
   formEl.elements.keep.checked=!!row.keep
   formEl.dataset.revision=row.id;formEl.dataset.previous=row.version
   formEl.querySelector('button[type=submit]').textContent='Отправить снова →'
   $('#correction')?.remove()
   formEl.insertAdjacentHTML('afterbegin','<div class="note" id="correction"><b>Исправить заявку №'+row.id+'</b><p>'+esc(row.note)+'</p><a href="/stuff/sell.html">Отменить изменения</a></div>')
   sync();formEl.scrollIntoView();return
  }
  const pick=$('[data-pick="'+row.id+'"]')
  const unit=pick&&row.status==='live'&&['sold','reserved'].includes(action)
  if(action!=='sold'&&!confirm(sellerButtons[action]+' · '+row.title+'?'))return
  b.disabled=true
  try{
   await api('mine/'+row.id,{version:row.version,action,variant:unit?Number(pick.value):undefined})
   const fresh=await api('me')
   if(!fresh.items)throw Error('Сессия истекла. Откройте кабинет через бота.')
   a.items=fresh.items
   cards.innerHTML='<summary>Объявления · '+a.items.length+'</summary>'+a.items.map(sellerCard).join('')
   if(action==='sold')cards.insertAdjacentHTML('afterbegin','<p role="status" class="note">'+esc(row.title)+' · Продано. '+(row.keep?'В архиве без контактов.':'Снято с продажи.')+'</p>')
  }catch(error){$('#error').textContent=error.message}finally{b.disabled=false}
 }
 const files=[null,null,null,null]
 const shots=Array.from(document.querySelectorAll('[data-shot]'))
 function display(i,f){
  const parent=shots[i].parentNode
  const old=parent.querySelector('img')
  if(old){URL.revokeObjectURL(old.src);old.remove()}
  parent.parentNode.querySelector('button')?.remove()
  files[i]=f
  if(!f)return
  const im=new Image();im.src=URL.createObjectURL(f);im.alt=''
  parent.append(im)
  const remove=document.createElement('button')
  remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Убрать '+shots[i].getAttribute('aria-label'))
  remove.onclick=()=>display(i,null)
  parent.parentNode.append(remove)
 }
 shots.forEach((el,i)=>{
  el.multiple=i===0
  el.onchange=()=>{
   const added=Array.from(el.files);el.value=''
   if(!added.length)return
   if(added.length>4-i){$('#error').textContent='Выбери до четырёх фото.';return}
   preparePhotos(el,added,copies=>copies.forEach((f,n)=>display(i+n,f)))
  }
 })
 const sync=()=>{
  const swim=/купаль|бикини|плавки|swim|bikini/i.test($('[name=title]').value)
  $('#proof').hidden=!swim
  $('[name=proof]').disabled=!swim
  if(!swim)$('[name=proof]').checked=false
  shots[2].parentNode.parentNode.querySelector('small').textContent=swim?'Обязательно':'Если есть'
 }
 $('[name=title]').oninput=sync;sync()
 form(async fd=>{
  if(!files[0]||!files[1])throw Error('Добавь обложку и фото детали.')
  if(fd.has('proof')&&!files[2])throw Error('Добавь фото бирки купальника.')
  files.filter(Boolean).forEach(file=>fd.append('photos',file))
  if(files[3])fd.set('defect','yes')
 const edit=$('#listing').dataset
 if(edit.revision){fd.set('revision',edit.revision);fd.set('previous',edit.previous)}
 const stock=Array.from(document.querySelectorAll('.variantRow'),row=>{
  const [size,color,qty]=row.querySelectorAll('input')
  return {size:size.value.trim(),color:color.value.trim(),qty:Number(qty.value)}
 })
 if(stock.length)fd.set('stock',JSON.stringify(stock))
 if(a.editorId)fd.set('editor_sid',a.editorId)
 const d=await api('items',fd)
 if(a.editorId){location.href='/admin/stuff/?queue='+d.id;return}
 main.innerHTML=`<h1>Заявка отправлена</h1><p>Мы получили заявку №${d.id}. Ответ появится в «Моих вещах».</p><button>Мои вещи и новая вещь →</button>`;$('main button').onclick=init;scrollTo(0,0)})
}
init().catch(e=>{main.textContent=e.message;main.insertAdjacentHTML('beforeend','<a class="cta" href="/stuff/sell.html">Войти снова</a>')})
