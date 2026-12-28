(()=>{
const groups=['Hinatazaka46','Nogizaka46','Sakurazaka46','other'],jp=['日向坂46','乃木坂46','櫻坂46','その他'];
const norm=x=>String(x??'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
const hasJP=x=>typeof x==='string'&&/[ぁ-ヿ一-龥々]/u.test(x);
const groupOf=x=>groups.find((g,i)=>norm(x).includes(norm(g))||norm(x).includes(jp[i]));
const fold=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f'’._-]/g,'').replace(/髙/g,'高').replace(/﨑/g,'崎').replace(/[邊邉]/g,'辺').replace(/櫻/g,'桜').replace(/ou/g,'o').replace(/uu/g,'u');
const aliases={yuu:'yu',yu:'yu',itzuki:'izuki',itsuki:'izuki',hiro:'hiiro',shiduki:'shizuki',arno:'aruno',yohko:'yoko',iori:'iori',marie:'marie'};
const ref=window.fanRoster.map(([group,generation,full,first,last])=>({group,generation,full,english:first+' '+last,first,last}));
function resolve(group,full,en='',gen=0){
 const pool=groups.slice(0,3).includes(group)?ref.filter(r=>r.group===group):ref;
 const ja=fold(full),rom=fold(en||full);
 let found=pool.filter(r=>fold(r.full)===ja);
 if(!found.length)found=pool.filter(r=>[fold(r.english),fold(r.last+r.first)].includes(rom));
 if(!found.length&&(!hasJP(full)||[...ja].length<=3)){
   const first=aliases[rom]||rom;
   found=pool.filter(r=>fold(r.first)===first&&(!hasJP(full)||fold(r.full).endsWith(ja)));
   if(found.length>1&&gen)found=found.filter(r=>r.generation===+gen);
 }
 if(found.length===1)return found[0];
 return {group:group||'other',full,english:en||full,generation:+gen||0}
}
function display(m,lang){
 const r=resolve(m.group,m.full||m.jp||m.name,m.romaji||m.name,m.generation||m.gen);
 return lang==='en'?r.english:r.full
}
function enhance(m){
 const r=resolve(m.group,m.full,m.name,m.generation);
 return {...m,group:r.group,full:r.full,jp:r.full,english:r.english,generation:r.generation}
}

function parse(data,file='',fallback='other'){
 const p=data.person||data;if(!p||typeof p!=='object'||Array.isArray(p)||data.template||data.report)throw Error(file);
 const group=groupOf(file.split('/').slice(0,-1).join('/'))||groupOf(p.group||data.group)||fallback;
 const fields=[p,data].flatMap(d=>[d.fullJapaneseName,d.nameJapanese,d.nameJapaneseFull,d.japanese_name,d.full_name_ja,d.japaneseFullName,d._liteFullName,d.fullNameJP,d.fullNameJa,d.fullNameJp,d.fullName,d.full,d.name?.ja,d.name?.jp,d.nameJP,d.nameJa,d.jpName,d.japaneseName,d.nameJp,d.name_ja,d.name_jp,d.jaName,d.name,d.jp,d.ja,d._liteJapanese]);
 const suffix=file.split('/').pop().replace(/\.person\.json$/i,'').split('_').pop();
 const en=String(p.romaji||p.name?.en||(typeof p.name==='string'?p.name:'')).trim();
 const local=fields.filter(hasJP).map(s=>s.trim()).sort((a,b)=>norm(b).length-norm(a).length)[0];
 const rawFull=(hasJP(suffix)&&(!local||norm(suffix).length>norm(local).length&&norm(suffix).endsWith(norm(local)))?suffix:local)||en;
 const gen=parseInt(p.generation||p.gen||data.generation)||0;
 const match=resolve(group,rawFull,en,gen),full=match.full;
 if(!full||full.length>120)throw Error(file);
 const key=group+'_'+norm(rawFull),color=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
 const image=typeof p.image==='string'&&/^data:image\/(png|jpg|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(p.image)?p.image.replace(/^data:image\/jpg;/,'data:image/jpeg;'):'';
 const style={};for(const k of ['photoZoom','photoX','photoY','avatarSize','ringWidth','ringGap','ringAngle','nameX','nameY','nameRotate','nameSize'])if(Number.isFinite(p[k]))style[k]=p[k];
 return {key,group:match.group,name:en||match.english,jp:full,full,english:match.english,c1:color(p.color1||p.c1,'#ca3020'),c2:color(p.color2||p.c2,'#25475a'),generation:match.generation,image,style,abbr:String(p.abbr||p._liteJapanese||p.jp||full).slice(0,1)}
}
const catalog=new Map(),local=new Map(),listeners=[],paths=window.memberPaths||[];
const t=(a,b,c)=>document.documentElement.lang==='en'?b:document.documentElement.lang==='zh-CN'?c:a;
const box=document.createElement('dialog');box.id='membersPanel';
box.innerHTML='<form method="dialog"><button style="float:right" aria-label="Close">×</button></form><h2></h2><p></p><select></select><input type="text" maxlength="80"><input type="text" id="fanEnglish" maxlength="80"><input type="number" id="fanGen" min="1" max="99"><input type="color" value="#ca3020"><input type="color" value="#25475a"><button id="addLocal"></button><label>＋ JSON<input type="file" accept=".json,application/json" multiple hidden></label><output></output><section></section>';
document.body.append(box);const style=document.createElement('style');style.textContent=`
#membersPanel{background:#eee3c8;color:#191a17;border:2px solid;box-shadow:5px 5px #191a17;padding:18px;width:min(400px,86vw);max-height:80dvh;box-sizing:border-box;font:14px Arial}#membersPanel::backdrop{background:#191a1780}#membersPanel h2{margin:6px 0}#membersPanel :is(button,label,select,input:not([hidden])){display:inline-block;background:#fcf3df;border:1px solid #191a17;box-sizing:border-box;font:bold 16px Arial;padding:8px;margin:3px 4px 5px 0;color:#191a17;min-height:42px;cursor:pointer}#membersPanel select,#membersPanel [type=text],#membersPanel [type=number]{width:100%}#membersPanel [type=color]{width:40px;vertical-align:middle;padding:2px}#membersPanel #addLocal{background:#ca3020;color:white}#membersPanel output{display:block;color:#a22}#membersPanel section div{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #191a1755}`;document.head.append(style);
const q=s=>box.querySelector(s),db=new Promise(resolve=>{try{const r=indexedDB.open('fan-members-'+location.pathname.replace(/[^/]*$/,''),1);r.onupgradeneeded=()=>r.result.createObjectStore('profiles');r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)}catch{resolve(null)}});
async function storage(fn){try{let d=await db;if(!d)throw Error();return await new Promise((res,rej)=>{let tx=d.transaction('profiles','readwrite'),r=fn(tx.objectStore('profiles'));tx.oncomplete=()=>res(r.result);tx.onabort=rej})}catch{q('output').textContent=t('一時保存のみ','Session only','仅本次有效')}}
let failed=0,done=false;
function update(){
 q('h2').textContent=t('人物','Members','成员');
 q('p').textContent=(done?catalog.size+' '+t('件','profiles','人'):t('読込中…','Loading…','加载中…'))+' · '+t('追加分はこの端末のみ','Additions stay on this device','新增成员仅保存在本机')+(failed?' · '+failed+t(' 件失敗',' failed',' 个失败'):'');
 let g=q('select').value;q('select').replaceChildren(...groups.map((v,i)=>new Option(i===3?t('その他','Other','其他'):t(jp[i],v,jp[i]),v)));q('select').value=g||groups[1];
 q('[type=text]').placeholder=t('日本語のフルネーム','Full Japanese name','日文全名');q('#fanEnglish').placeholder=t('ローマ字（任意）','Romaji (optional)','罗马字（可选）');q('#fanGen').placeholder=t('期別（任意）','Generation (optional)','期别（可选）');q('#addLocal').textContent=t('追加','Add','添加');
 q('section').replaceChildren(...Array.from(local.values(),m=>{let d=document.createElement('div'),b=document.createElement('button');d.textContent=display(m,document.documentElement.lang);b.textContent='×';b.onclick=async()=>{local.delete(m.key);await storage(s=>s.delete(m.key));notify()};d.append(b);return d}))
}
function list(){
 const unique=new Map();
 for(const m of new Map([...catalog,...local]).values()){
  const id=m.group+'_'+norm(m.full),previous=unique.get(id);
  unique.set(id,previous?{...m,key:previous.key}:m)
 }
 return [...unique.values()]
}
async function addMany(rows){
 if(!rows.length)return;
 for(const m of rows)local.set(m.key,m);
 await storage(s=>{let last;for(const m of rows)last=s.put(m,m.key);return last});notify()
}
function notify(){update();listeners.forEach(f=>f(list()))}
async function add(m){local.set(m.key,m);await storage(s=>s.put(m,m.key));notify();return m}
q('#addLocal').onclick=async()=>{let n=q('[type=text]');if(!n.value.trim())return n.focus();const [a,b]=box.querySelectorAll('[type=color]');await add(parse({name:q('#fanEnglish').value.trim()||n.value,fullNameJP:n.value,gen:q('#fanGen').value,color1:a.value,color2:b.value},'',q('select').value));n.value=q('#fanEnglish').value=q('#fanGen').value=''};
q('[type=file]').onchange=async e=>{q('output').textContent='';for(const f of e.target.files){try{await add(parse(JSON.parse(await f.text()),f.name,q('select').value))}catch{q('output').textContent+='⚠ '+f.name+' '}}e.target.value=''};
const ready=(async()=>{let next=0;const results=[];
 async function worker(){while(next<paths.length){const i=next++,path=paths[i];try{const r=await fetch(path.split('/').map(encodeURIComponent).join('/'),{cache:'no-cache'});if(!r.ok)throw Error();results[i]=parse(await r.json(),path)}catch{failed++}}}
 const saved=await storage(s=>s.getAll());for(const m of saved||[])local.set(m.key,enhance(m));
 await Promise.all(Array.from({length:5},worker));for(const m of results)if(m){if(catalog.has(m.key)){failed++;console.warn('Duplicate profile',m.key);continue}catalog.set(m.key,m)}
 done=true;notify()})();
window.Fan={resolve,display,parse,ready,list,norm,add,addMany,update,open(){update();box.showModal()},watch(fn){listeners.push(fn);if(done)fn(list())}};
})();
