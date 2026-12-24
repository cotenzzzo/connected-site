function coverWords(title){
 const text=title.trim()
 const special={'R&B Style':['R&B','style'],'Like Coachella':['like','Coachella'],MTV:['MTV',''],Jacksonchella:['Jackson','chella'],UK:['UK','garage']}
 if(Object.hasOwn(special,text))return special[text]
 const words=text.split(/\s+/)
 if(words.length===1)return [text,'']
 const cut=words.slice(1).reduce((best,_,j)=>Math.abs(words.slice(0,j+1).join(' ').length-text.length/2)<Math.abs(words.slice(0,best).join(' ').length-text.length/2)?j+1:best,1)
 return [words.slice(0,cut).join(' '),words.slice(cut).join(' ')]
}
function cropStyle({x=50,y=12,zoom=1}={}){
 return `width:${100*zoom}%;height:${100*zoom}%;left:${x*(1-zoom)}%;top:${y*(1-zoom)}%;object-position:${x}% ${y}%`
}
function coverArt({title,crop,date},image,escapeText){
 const match=title.trim().match(/^(.*?)(?:\s+|(?=[#№]))((?:(?:ep\.?|ip|эп\.?|vol\.?|№|#)\s*)?\d+(?:[\/–-]\d+)?(?:s|е|ые)?)$/iu)
 const [head,sticker]=coverWords(match?.[1]||title)
 const number=match?.[2]||''
 return `<img loading="lazy" decoding="async" src="${escapeText(image)}" style="${cropStyle(crop)}" draggable="false" alt="">
 <svg class="coverType" viewBox="0 0 400 260" aria-hidden="true">
 <text class="kicker" x="200" y="40">DRESS CODE</text>
 <text class="headline" x="200" y="119">${escapeText(head)}</text>
 <g transform="rotate(-6 200 150)"><text class="sticker" x="200" y="160">${escapeText(sticker)}</text></g>
 <text class="edition" x="352" y="200">${escapeText(number)}</text>
 <text class="eventDate" x="200" y="230">${escapeText(date||'')}</text>
 </svg>`
}
function fitCovers(){
 // Measure the ink, including the script's swashes, in the common SVG coordinate system.
 const ctx=document.createElement('canvas').getContext('2d')
 for(const svg of document.querySelectorAll('.coverType')){
  const fit=(selector,maxWidth,maxHeight)=>{
   const t=svg.querySelector(selector)
   t.removeAttribute('transform')
   const style=getComputedStyle(t)
   ctx.font=style.fontSize+' '+style.fontFamily
   const ink=ctx.measureText(t.textContent),bounds=t.getBBox()
   const box={x:bounds.x,width:bounds.width,y:+t.getAttribute('y')-ink.actualBoundingBoxAscent,height:ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent}
   const scale=Math.min(1,maxWidth/(box.width||1),maxHeight/(box.height||1))
   return {t,box,scale}
  }
  const h=fit('.headline',306,68),s=fit('.sticker',224,52)
  const place=({t,box,scale},y)=>t.setAttribute('transform',`translate(200 ${y}) scale(${scale}) translate(${-box.x-box.width/2} ${-box.y})`)
  const bottom=130+(h.box.height*h.scale-s.box.height*s.scale)*.5
  svg.querySelector('.kicker').setAttribute('y',bottom-h.box.height*h.scale-20)
  place(h,bottom-h.box.height*h.scale)
  place(s,bottom+(h.t.textContent==='UK'?3:-1))
  const below=bottom+s.box.height*s.scale
  const number=svg.querySelector('.edition')
  number.setAttribute('y',below+(s.t.textContent?32:36))
  place(fit('.eventDate',345,24),below+(number.textContent?44:23))
 }
}
const coverFonts=Promise.all(['Benzin','Tygra'].map(font=>document.fonts.load('80px '+font))).catch(()=>{})
