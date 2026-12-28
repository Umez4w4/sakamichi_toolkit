(()=>{
const lang=(ja,en,zh)=>document.documentElement.lang==='en'?en:document.documentElement.lang.startsWith('zh')?zh:ja
const defaults=()=>({mode:'original',w:4,h:5,z:1,x:0,y:0})
const modes=['original','1:1','4:5','3:4','9:16','16:9','custom']
const key='fanres.ratio.'+location.pathname
let current=defaults()
try{const o=JSON.parse(localStorage.getItem(key));if(o&&modes.includes(o.mode))current={...current,...o}}catch{}
function size(o){
 let [a,b]=o.mode==='custom'?[+o.w,+o.h]:o.mode.split(':').map(Number)
 const gcd=(a,b)=>b?gcd(b,a%b):a,d=gcd(a,b)
 a/=d;b/=d
 const k=Math.floor(Math.min(3200/a,4096/b))
 const w=k?a*k:Math.max(1,Math.round(a*Math.min(3200/a,4096/b))),h=k?b*k:Math.max(1,Math.round(b*Math.min(3200/a,4096/b)))
 return {w,h,H:1600*h/w}
}
const fit=(w,h,W,H)=>Math.min(W/w,H/h)
function compose(src,o=current,kind='',clear=false){
 if(o.mode==='original')return src
 const {w,h,H}=size(o)
 const [,sw,sh]=src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number)
 const part=(x,y,a,b,X,Y,W,D)=>`<svg x="${X}" y="${Y}" width="${W}" height="${D}" viewBox="${x} ${y} ${a} ${b}" overflow="hidden"><use href="#frArt" xlink:href="#frArt"/></svg>`
 let art=''
 if(kind==='board'&&H>=1770){
  const fw=Math.min(1600,H*.9),fh=fw/1600
  const top=164*fh,bottom=86*fh,gap=18
  const r=fit(764,870,1536,(H-top-bottom-3*gap)/2),dx=(1600-764*r)/2,dy=(H-top-bottom-1740*r)/3
  art=part(0,0,1600,164,(1600-fw)/2,0,fw,top)+part(30,164,764,870,dx,top+dy,764*r,870*r)+part(806,164,764,870,dx,top+dy*2+870*r,764*r,870*r)+part(0,1034,1600,86,(1600-fw)/2,H-bottom,fw,bottom)
  art+='<path d="M'+dx+' '+(top+dy*1.5+870*r)+'h'+764*r+'" stroke="#191a17" stroke-width="3"/>'
 }else{
  const r=fit(sw,sh,1600,H)
  art=part(0,0,sw,sh,(1600-sw*r)/2,(H-sh*r)/2,sw*r,sh*r)
 }
 const raw=src.slice(src.indexOf('<svg')).replace(/^<svg /,'<svg id="frArt" ').replace(/width="[^"]*" height="[^"]*"/,'width="'+sw+'" height="'+sh+'"')
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 1600 ${H}"><defs>${raw}</defs>${clear?'':'<rect width="100%" height="100%" fill="#eee3c8"/>'}<g transform="translate(${1600*o.x+800*(1-o.z)} ${H*(o.y+.5*(1-o.z))}) scale(${o.z})">${art}</g></svg>`
}
const controls=[]
function label(o){return o.mode==='original'?lang('比率','Ratio','比例'):o.mode==='custom'?o.w+':'+o.h:o.mode}
function update(){for(const el of controls){el.textContent=label(current);el.title=lang('出力比率','Export frame','导出比例')}}
new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
function bind(el,render,commit=()=>{}){
 if(!el)return
 const b=document.createElement('button');b.dataset.target=el.id;b.type='button';b.className=el.classList.contains('lite-btn')?'lite-btn frameBtn':'frameBtn';b.style.cssText='padding:7px 10px;min-height:36px;font:bold 13px Arial;color:#191a17;border:1px solid #191a17;background:#fcf3df;cursor:pointer;white-space:nowrap'
 el.before(b);controls.push(b);update()
 b.onclick=()=>open(render,commit)
}
function open(render,commit){
 const dlg=document.createElement('dialog')
 dlg.style.cssText='width:min(94vw,720px);height:min(92dvh,900px);max-width:96vw;max-height:95dvh;background:#eee3c8;border:2px solid #191a17;padding:0;color:#191a17;box-shadow:5px 5px #191a17;margin:auto'
 document.body.append(dlg)
 const root=dlg.appendChild(document.createElement('div')).attachShadow({mode:'open'})
 root.host.style.height='100%'
 const t=lang
 root.innerHTML=`<style>*{box-sizing:border-box}section{height:100%;display:flex;flex-direction:column;padding:14px;gap:10px;font:700 14px Arial,sans-serif}section>div{display:flex;gap:8px;align-items:center;flex-wrap:wrap}button,select,input{background:#fff6de;color:#191a17;border:1px solid;padding:8px;font:700 16px Arial;cursor:pointer;min-width:0;min-height:38px}select{flex:auto}button:hover{background:#e9af34}strong{font-size:17px;border-left:7px solid #ca3020;padding-left:8px}#desk{flex:1;min-height:60px;background:#292a26;overflow:hidden;display:grid;place-items:center;position:relative;touch-action:none;cursor:grab}#page{position:absolute;overflow:hidden;outline:1px solid #fff8;pointer-events:none;background:#eee3c8}#page>*{width:100%;height:100%;display:block}#frApply{background:#c83221;color:white;border-color:#191a17;box-shadow:2px 2px #191a17}#dims input{width:80px}input[type=range]{flex:1;padding:0;accent-color:#c83221}small{font-size:12px}button{font-size:14px}span{margin-left:auto}[hidden]{display:none!important}</style>
 <section><div><strong>${t('出力比率','Export frame','导出比例')}</strong><select id="ratio" aria-label="Ratio"></select><span id="px"></span></div>
 <div id="dims" hidden><input type="number" min="1" max="10000" aria-label="Width"> : <input type="number" min="1" max="10000" aria-label="Height"><small>${t('幅 : 高さ','Width : Height','宽 : 高')}</small></div>
 <div id="desk"><div id="page"></div></div>
 <div id="tools"><small>${t('ドラッグで移動','Drag to move','拖动平移')}</small><input id="z" type="range" min="50" max="300" aria-label="Zoom"><output></output><button id="reset">${t('リセット','Reset','重置')}</button></div>
 <div><button id="cancel">${t('取消','Cancel','取消')}</button><span></span><button id="frApply">${t('適用','Apply','应用')}</button></div></section>`
 const q=id=>root.getElementById(id),o={...current},page=q('page'),desk=q('desk'),sel=q('ratio'),[a,b]=q('dims').children
 for(const m of modes)sel.add(new Option(m==='original'?t('元の比率','Original','原始比例'):m==='custom'?t('カスタム','Custom','自定义'):m,m))
 sel.value=o.mode;a.value=o.w;b.value=o.h
 let ratio=1,drag,job=0,url
 function place(){
  const w=Math.min(desk.clientWidth-14,(desk.clientHeight-14)*ratio)
  page.style.width=w+'px';page.style.height=w/ratio+'px'
 }
 const resize=new ResizeObserver(place);resize.observe(desk)
 function zoom(){
  q('z').value=Math.round(o.z*100);root.querySelector('output').textContent=q('z').value+'%'
  if(page.firstChild)page.firstChild.style.transform='translate('+o.x*100+'%,'+o.y*100+'%) scale('+o.z+')'
 }
 async function preview(){
  const token=++job
  q('dims').hidden=o.mode!=='custom';q('tools').hidden=o.mode==='original'
  q('frApply').disabled=true
  if(o.mode==='custom'&&(!a.value||!b.value||!a.checkValidity()||!b.checkValidity()))return
  if(o.mode==='custom'){o.w=+a.value;o.h=+b.value}
  try{
   const art=await render({...o,x:0,y:0,z:1})
   if(token!==job)return
   let img=art,w,h
   if(typeof art==='string'){
    const dims=art.match(/<svg[^>]*?width="([\d.]+)" height="([\d.]+)"/)
    w=+dims[1];h=+dims[2]
    img=new Image();if(url)URL.revokeObjectURL(url)
    img.src=url=URL.createObjectURL(new Blob([art],{type:'image/svg+xml;charset=utf-8'}))
    await img.decode()
   }else{w=art.dataset.w;h=art.dataset.h}
   if(token!==job)return
   ratio=w/h;page.replaceChildren(img);place();zoom()
   q('px').textContent=w+' × '+h+' px';q('frApply').disabled=false
  }catch(e){if(token===job){q('px').textContent=t('プレビュー不可','Preview unavailable','无法预览');console.warn(e)}}
 }
 function reset(){o.x=o.y=0;o.z=1;zoom()}
 sel.onchange=()=>{o.mode=sel.value;reset();preview()}
 a.oninput=b.oninput=()=>{reset();preview()}
 q('z').oninput=e=>{o.z=e.target.value/100;zoom()};q('reset').onclick=reset
 desk.onpointerdown=e=>{if(o.mode==='original')return;desk.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,o.x,o.y]}
 desk.onpointermove=e=>{if(!drag)return;const cap=n=>Math.min(.95,Math.max(-.95,n));o.x=cap(drag[2]+(e.clientX-drag[0])/page.clientWidth);o.y=cap(drag[3]+(e.clientY-drag[1])/page.clientHeight);zoom()}
 desk.onpointercancel=desk.onpointerup=()=>drag=null
 desk.onwheel=e=>{e.preventDefault();if(o.mode!=='original'){o.z=Math.max(.5,Math.min(3,o.z*Math.exp(-e.deltaY*.002)));zoom()}}
 dlg.onclose=()=>{++job;resize.disconnect();if(url)URL.revokeObjectURL(url);dlg.remove()}
 q('cancel').onclick=()=>dlg.close()
 q('frApply').onclick=()=>{current=o;try{localStorage.setItem(key,JSON.stringify(o))}catch{}update();dlg.close();commit()}
 dlg.showModal();preview()
}
window.Frame={bind,compose,size,get value(){return current}}
})()
