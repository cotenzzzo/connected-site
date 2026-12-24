const $=s=>document.querySelector(s),main=$('main')
const labels={review:'На проверке',live:'На сайте',reserved:'Бронь',revision:'На доработке',rejected:'Не подходит',archived:'Снято',sold:'Продано'}
const cats=['','Куртки','Верх','Низ','Сумки','Обувь','Аксессуары','Комплекты']
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
async function readApi(url){
 const startup=['editor','queue','studio','sellers','finds','find-editor','find-draft','activity'].includes(url)
 if(!startup)return stuffFetch('/api/'+url)
 for(let attempt=0;attempt<2;attempt++){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),8000)
  try{
   const r=await stuffFetch('/api/'+url,{signal:controller.signal,cache:'no-store'})
   if(r.status===401||r.redirected)throw Object.assign(Error('Войди снова.'),{status:401})
   if(r.status<500&&r.headers.get('content-type')?.includes('application/json')){
    const data=await r.json()
    return {ok:r.ok,json:async()=>data}
   }
  }catch(error){if(error.status===401)throw error}
  finally{clearTimeout(timer)}
  if(!attempt)await new Promise(resolve=>setTimeout(resolve,650))
 }
 throw Error('Не удалось загрузить данные. Проверь соединение и повтори попытку.')
}
async function api(url,body){
 $('#error').textContent=''
 let res=body?await stuffFetch('/api/'+url,{method:'POST',headers:{'X-Connected':'1',...(body instanceof FormData?{}:{'Content-Type':'application/json'})},body:body instanceof FormData?body:JSON.stringify(body)}):await readApi(url)
 let data
 try{data=await res.json()}catch{
  if(res.status===401||res.redirected)throw Error('Сессия закончилась. Войди в редактор заново.')
  throw Error(res.status===413?'Слишком большой файл. Выбери фото поменьше.':'Сервер не ответил. Обнови входящие и проверь, появилась ли карточка.')
 }
 if(!res.ok)throw Error(typeof data.detail==='string'?data.detail:'Проверьте все поля и фото.')
 return data
}
window.onunhandledrejection=e=>{$('#error').textContent=e.reason.message}
function form(fn){$('form').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button[type=submit]');b.disabled=true;try{await fn(new FormData(f))}finally{b.disabled=false}}}

const detailNames={type:'Тип вещи',brand:'Бренд / производитель',color:'Цвет',material:'Материал',fit:'Посадка',measure:'Замеры и характеристики',flaws:'Дефекты и следы использования',delivery:'Способ передачи'}
function specs(d={}){
 const suggestions={color:['Чёрный','Белый','Серый','Бежевый','Коричневый','Красный','Розовый','Оранжевый','Жёлтый','Зелёный','Синий','Голубой','Фиолетовый','Серебристый','Золотистый','Мультиколор'],fit:['По фигуре','Прямая','Свободная','Оверсайз','Укороченная'],type:['Джерси','Топ','Футболка','Платье','Джинсы','Юбка','Пиджак','Ботинки','Сумка','Винил','Светильник']}
 return '<div class="specs">'+Object.entries(detailNames).map(([k,label])=>{
 const value=esc(d[k]||'')
 const options=suggestions[k]
 const control=k==='delivery'?'<select data-spec="delivery">'+['','Встреча','Доставка','Встреча и доставка'].map(v=>`<option value="${v}" ${v===value?'selected':''}>${v||'По договорённости'}</option>`).join('')+'</select>':
 ['measure','flaws'].includes(k)?`<textarea data-spec="${k}" rows="2" maxlength="180">${value}</textarea>`:
 `<input data-spec="${k}" value="${value}" maxlength="${({brand:65,type:55,color:40,material:90,fit:50})[k]}" ${options?'list="opts-'+k+'"':''}>`+(options?'<datalist id="opts-'+k+'">'+options.map(v=>'<option>'+v+'</option>').join('')+'</datalist>':'')
 return '<label>'+label+control+'</label>'
 }).join('')+'</div>'
}
function readSpecs(){return Object.fromEntries([...document.querySelectorAll('[data-spec]')].filter(el=>!el.disabled).map(el=>[el.dataset.spec,el.value.trim()]))}
