const stuffPublic='https://connected.tenzzzo.com/stuff/'
const stuffHome=location.hostname==='admin.connected.tenzzzo.com'?stuffPublic:location.origin+'/stuff/'
const stuffAPI=(location.hostname==='connected.tenzzzo.com'?'https://admin.connected.tenzzzo.com':'')+'/admin/stuff/api.php'
const stuffMedia=stuffAPI+'?media='
async function stuffFetch(path,opt={}){
 const external=location.hostname==='connected.tenzzzo.com'
 const route=path.slice(5).replace('?','&')
 if(opt.body instanceof FormData){
  const f={},x=[],files=[]
  for(const [k,v] of opt.body.entries()){
   if(typeof v==='string')f[k]=v
   else if(v.size){
    const photo=route==='asset'||route==='find-share'?await stuffPhoto(v):v
    x.push({k:k+'[]',n:'image',s:photo.size});files.push(photo)
   }
  }
  opt={...opt,body:new Blob([JSON.stringify({f,x})+'\n',...files],{type:'application/octet-stream'})}
 }
 const cacheable=['site','catalog','guide'].includes(route)
 const controller=cacheable?new AbortController():null
 const timer=controller&&setTimeout(()=>controller.abort(),4500)
 try{
  if(external&&route==='activity')opt={...opt,headers:{'Content-Type':'text/plain'}}
  const request=suffix=>fetch(stuffAPI+'?route='+route+suffix,{...opt,credentials:external?'include':'same-origin',signal:opt.signal||controller?.signal})
  let response
  try{response=await request('')}catch(error){
   if(!external||!cacheable)throw error
   response=await request('&attempt=1')
  }
  if(!external&&response.ok&&response.headers.get('content-type')?.includes('text/html')&&(await response.clone().text()).includes('http-equiv="Refresh"'))response=await request('&attempt=1')
  if(location.hostname==='admin.connected.tenzzzo.com'&&response.ok&&/^(site|studio|version)/.test(route)){
   return new Response((await response.text()).replaceAll('"/stuff/images/','"https://connected.tenzzzo.com/stuff/images/'),{headers:{'Content-Type':'application/json'}})
  }
  if(!cacheable||(response.ok&&response.headers.get('content-type')?.includes('json')))return response
 }catch(e){if(!cacheable)throw e}
 finally{if(timer)clearTimeout(timer)}
 if(route==='site'||route==='guide')return fetch('/stuff/site.json')
 if(window.readyFilm)throw Error('Нет связи с каталогом')
 return Response.json({items:[],archive:[],sales:{},bot:'connectedstuff_bot',preview:false})
}
// Prepare files sequentially. Only the scaled copy is kept in the form.
let stuffHeic
async function stuffPhoto(file){
 const heic=/heic|heif/i.test(file.type)||/\.hei[cf]$/i.test(file.name)
 if(!file.size)throw Error('Файл пустой. Выбери фото ещё раз.')
 if(!heic&&!/^image\/(jpeg|png|webp)$/i.test(file.type)&&!(/\.(jpe?g|png|webp)$/i.test(file.name)&&!file.type))throw Error('Выбери фото в формате JPG, PNG, WebP или HEIC.')
 async function scale(blob){
  const image=new Image(),url=URL.createObjectURL(blob),canvas=document.createElement('canvas')
  try{
   await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url})
   const ratio=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight))
   canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio))
   canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio))
   const ctx=canvas.getContext('2d')
   ctx.drawImage(image,0,0,canvas.width,canvas.height)
   const alpha=/png|webp/i.test(file.type)
   const result=await new Promise(resolve=>canvas.toBlob(resolve,alpha?'image/webp':'image/jpeg',.91))
   if(!result||result.size>10485760)throw Error()
   return new File([result],'photo.'+(result.type==='image/jpeg'?'jpg':result.type.split('/')[1]),{type:result.type})
  }finally{
   URL.revokeObjectURL(url);image.removeAttribute('src');canvas.width=canvas.height=0
  }
 }
 try{return await scale(file)}catch{
  if(heic){
   try{
    stuffHeic??=new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src='/forms/heic-to.js'
     script.onload=()=>window.HeicTo?resolve(window.HeicTo):reject()
     script.onerror=reject
     document.head.append(script)
    })
    const convert=await stuffHeic
    return await scale(await convert({blob:file,type:'image/jpeg',quality:.94}))
   }catch{stuffHeic=null}
  }
  throw Error('Не удалось открыть «'+file.name+'». Попробуй другой файл или экспортируй фото в JPEG.')
 }
}
