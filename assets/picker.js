(()=>{
const $=id=>document.getElementById(id),states=new WeakMap(),groups=['Nogizaka46','Sakurazaka46','Hinatazaka46','other'];
const text=(ja,en,zh)=>document.documentElement.lang==='en'?en:document.documentElement.lang==='zh-CN'?zh:ja;
const groupLabel=g=>g==='other'?text('その他','Other','其他'):text(({Nogizaka46:'乃木坂46',Sakurazaka46:'櫻坂46',Hinatazaka46:'日向坂46'})[g],g,({Nogizaka46:'乃木坂46',Sakurazaka46:'櫻坂46',Hinatazaka46:'日向坂46'})[g]);
function element(tag,cls,t){const el=document.createElement(tag);el.className=cls;if(t!=null)el.textContent=t;return el}
function label(m){return m.me?text('自分','Me','自己'):Fan.display(m,document.documentElement.lang)}
function show(box,source,{selected=[],fixed='',prefer='',query='',type='lite',choose}={}){
 const st=states.get(box)||{};states.set(box,st);
 const rows=source.map(m=>({...m,...(m.me?{}:Fan.resolve(m.group,m.full,m.romaji||m.name,m.generation))}));
 const active=new Set(selected),pick=rows.find(m=>active.has(m.id)&&!m.me);
 const selection=selected.join('|'),changed=st.selection!==selection;
 const options=groups.filter(g=>rows.some(m=>m.group===g));
 const prior=st.group;
 st.group=fixed||(changed&&pick?.group)||[st.group,prefer].find(g=>options.includes(g))||options[0]||'other';
 if(st.group!==prior)st.gen=null;
 st.selection=selection;
 const result=rows.filter(m=>!m.me&&m.group===st.group);
 const gens=[...new Set(result.map(m=>m.generation))].sort((a,b)=>(a||100)-(b||100));
 if(changed&&pick?.group===st.group)st.gen=pick.generation;
 if(!gens.includes(st.gen))st.gen=gens[0];
 const previous=box.querySelector('.fp-grid')?.scrollTop||0;
 box.classList.add('fp');box.replaceChildren();
 const groupRow=element('div','fp-top');
 function rerender(){show(box,source,{selected,fixed,prefer,query,type,choose})}
 function card(m){
  let b=element('button','fp-card'+(active.has(m.id)?' fp-on':''));b.type='button';
  b.setAttribute('aria-pressed',active.has(m.id));b.setAttribute('aria-label',label(m));b.title=label(m);
  if(type==='lite')b.dataset.liteMember=m.id;
  if(type==='history')b.dataset.hmember=m.id;
  if(choose)b.onclick=()=>choose(m);
  const ring=element('span','fp-ring'),face=element('span','fp-face');
  ring.style.setProperty('--a',m.c1);ring.style.setProperty('--b',m.c2);
  face.textContent=label(m).slice(0,1);
  if(m.image){const im=new Image();im.alt='';im.loading='lazy';im.src=m.image;im.onerror=()=>im.remove();face.append(im)}
  ring.append(face);b.append(ring,element('span','fp-label',label(m)));return b
 }
 const me=rows.find(m=>m.me);if(me)groupRow.append(card(me));
 if(!fixed){
  const sel=element('select','fp-group');sel.setAttribute('aria-label',text('グループ','Group','组合'));
  for(const g of options)sel.add(new Option(groupLabel(g),g));
  if(!options.length){sel.add(new Option(text('グループ','Group','组合'),''));sel.disabled=true}
  sel.value=st.group;sel.onchange=()=>{st.group=sel.value;st.gen=null;rerender();box.querySelector('select').focus({preventScroll:true})};
  groupRow.append(sel);box.append(groupRow)
 }
 const tabs=element('div','fp-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label',text('期別','Generation','期别'));
 for(const gen of gens){
  const title=gen?text(gen+'期生','Gen '+gen,'第'+gen+'期'):text('未設定','Unassigned','未分期');
  const b=element('button','fp-gen',title);b.type='button';b.dataset.gen=gen;b.setAttribute('aria-pressed',gen===st.gen);
  b.onclick=()=>{st.gen=gen;rerender();box.querySelector('.fp-grid').scrollTop=0;box.querySelector('.fp-gen[aria-pressed=true]').focus({preventScroll:true})};tabs.append(b)
 }
 if(gens.length)box.append(tabs);
 const grid=element('div','fp-grid'),needle=Fan.norm(query);
 for(const m of result.filter(m=>m.generation===st.gen)){
  if(needle&&!Fan.norm([m.full,m.english,m.romaji,m.name,m.english?.split(' ').reverse().join('')].join(' ')).includes(needle))continue;
  grid.append(card(m))
 }
 if(!grid.children.length)grid.append(element('small','fp-none',rows.some(m=>!m.me)?text('該当なし','No matches','没有匹配项'):text('メンバーを追加','Add members','添加成员')));
 box.append(grid);if(!changed&&prior===st.group)grid.scrollTop=previous;
 if(changed){const b=grid.querySelector('.fp-on');if(b)grid.scrollTop=Math.max(0,b.offsetTop-4)}
}
window.Picker={show,label,group:box=>states.get(box)?.group,language:()=>text('ja','en','zh-CN')};
})();
