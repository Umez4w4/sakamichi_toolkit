(()=>{
const modal=document.getElementById('liteImportModal'),local=document.getElementById('liteTemplateFile').closest('label');
const panel=document.createElement('section');
panel.id='publishedTemplates';
panel.innerHTML='<label for="designList"></label><select id="designList"></select><button type="button"></button><output role="status"></output>';
local.before(panel);
const [label,list,apply,status]=panel.children;
let busy=false,loaded=false,failed=false,items=[];
const t=(a,b,c)=>document.documentElement.lang==='en'?b:document.documentElement.lang==='zh-CN'?c:a;
function refresh(){
 label.textContent=t('公開テンプレート','Published templates','在线模板');
 apply.textContent=busy?t('読込中…','Loading…','加载中…'):t('適用','Apply','应用');
 list.hidden=apply.hidden=!items.length;
 list.disabled=apply.disabled=busy;
 status.textContent=failed?t('読み込めませんでした','Could not load template','加载失败'):!loaded?t('読込中…','Loading…','加载中…'):!items.length?t('公開テンプレートなし','No published templates yet','暂无在线模板'):'';
 local.firstChild.data=t('端末から選択','Choose from device','从设备选择');
}
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
refresh();
(async()=>{
 try{
 const res=await fetch('assets/templates.json',{cache:'no-cache'});
 if(!res.ok)throw Error();
 items=await res.json();
 items.forEach((item,i)=>list.add(new Option([item.group,item.title].filter(Boolean).join(' / '),String(i))));
 }catch{failed=true}
 loaded=true;refresh();
})();
let request;
modal.addEventListener('click',e=>{if(!panel.contains(e.target))request?.abort()},true);
apply.onclick=async()=>{
 const item=items[list.selectedIndex];if(!item||busy)return;
 busy=true;failed=false;refresh();request=new AbortController();
 try{
 const res=await fetch('templates/'+encodeURIComponent(item.file),{cache:'no-cache',signal:request.signal});
 if(!res.ok)throw Error();
 const file=new File([await res.blob()],item.file,{type:'application/json'});
 await Fan.ready;
 if(request.signal.aborted||modal.classList.contains('hidden'))return;
 await liteLoadJson(file);
 if(typeof window.refreshFanCalendar==='function')window.refreshFanCalendar();
 }catch(e){if(e.name!=='AbortError')failed=true}
 finally{busy=false;refresh()}
};
})();
