let site
const books=new Map()
function board(i){
 const e=books.get(i)
 return '<div class="refs">'+e.refs.map(k=>'<img loading="lazy" decoding="async" alt="Референс образа" src="'+gridPhoto(k)+'">').join('')+'</div><div class="refLinks">'+(e.link?'<a href="'+encode(e.link)+'" target="_blank" rel="noopener">Доска ↗</a>':'')+'</div>'
}
function setup(s){
 site=s
 document.title=s.title+' · '+s.brand
 groups.splice(0,groups.length,...s.categories.map(encode))
 const used=new Set(s.events.flatMap(e=>[e.cover,...e.sets.flat()]))
 const refs=new Set(s.events.flatMap(e=>e.refs))
 const pins=[...s.pins]
 for(const e of s.events)for(const image of e.refs){
  if(pins.some(p=>p.image===image))continue
  const file=image.split('/').pop()
  const [id,name,c]=({'2-2.jpg':['990000000000002','Клетчатый жакет и брюки с лампасами',1],'10-1.jpg':['990000000000010','Белый пиджак с брошью',1]})[file]||['ref'+file.replace(/[^a-z0-9]/gi,''),'Деталь образа',s.other]
  pins.push({image,id,name,board:e.link,source:'',c,size:'—',price:0})
 }
 for(const pin of pins){
 const gallery=[...new Set([pin.image,...(pin.gallery||[])])]
 products.push({...pin,dress:used.has(pin.id)||refs.has(pin.image),gallery,name:encode(pin.name),brand:encode(pin.find?pin.maker:pin.name),size:encode(pin.size),source:encode(pin.source),board:encode(pin.board),photos:pin.find?gallery.length:1})}
 for(const e of s.events)books.set(e.id,e)
 order.push(...products)
 $('.logo').firstChild.nodeValue=s.brand
 if((new URLSearchParams(location.search).get('logo')||(s.starLogo?'star':'plain'))==='star'){const mark=$('.logo');mark.classList.add('star-logo');mark.innerHTML='<img src="/stuff/connected-star.svg" alt="CONNECTED">'}
 $('#invite').firstChild.nodeValue=s.slogan+' '
 $('#invite a').textContent=s.cta.replace(/↗️?$/, '→')
 $$('.tabs a').forEach((a,i)=>{a.textContent=s.tabs[i];a.hidden=i===3&&!s.showBooks||i===1&&!s.showPeople})
 $$('#modes button').forEach((b,i)=>b.textContent=s.modes[i]||"Архив")
 $('#music button').textContent='♫  '+s.music
 $('#music a').href=s.playlist
 $('footer span').firstChild.nodeValue='© '+s.brand+' · '
 $('footer span a').href='https://t.me/'+s.contact
 $('footer span a').textContent=s.creator+' ↗'
 buildHeader()
 actions.about=()=>openPanel(`<h2>${encode(s.title)}</h2><p>${encode(s.about)}</p><h3>Как купить?</h3><p>${encode(s.buy)}</p><h3>Как продать?</h3><p>${encode(s.sell)}</p><a href="/stuff/mechanics.html">Как это работает →</a> · <a href="/stuff/rules.html${isDraft?'?draft=1':''}">Правила ↗</a><button class="primary" data-do="sell">Предложить вещь</button>`)
}
