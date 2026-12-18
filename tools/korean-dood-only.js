(()=>{
'use strict';
const ROOT=location.origin,CAT='/nation/كوريا-الجنوبية/';
if(!decodeURIComponent(location.pathname).startsWith(CAT)){alert('افتح تصنيف كوريا الجنوبية أولاً.');return}
if(document.getElementById('dood-only-panel'))return;
const wait=n=>new Promise(r=>setTimeout(r,n)),abs=(u,b)=>{try{return new URL(u,b).href}catch{return''}},same=u=>{try{return new URL(u).origin===ROOT}catch{return false}};
const isDood=u=>{try{return /dood|d000d/i.test(new URL(u).hostname)}catch{return false}};
const panel=document.createElement('div');panel.id='dood-only-panel';panel.style='position:fixed;z-index:2147483647;top:10px;left:3%;width:94%;background:#111827;color:white;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;max-height:75vh;overflow:auto';panel.innerHTML='<b>DOOD KOREAN RECOVERY</b><p id="ds">بدء الفحص...</p><button id="dx">إيقاف وحفظ</button>';document.body.appendChild(panel);
const st=panel.querySelector('#ds');let stop=false;panel.querySelector('#dx').onclick=()=>stop=true;
const get=async u=>{try{let r=await fetch(u,{credentials:'same-origin'});return r.ok?await r.text():''}catch{return''}},parse=s=>new DOMParser().parseFromString(s,'text/html'),txt=e=>(e?.textContent||'').replace(/\s+/g,' ').trim();
const pages=[location.href],seen=new Set(),works=new Map(),results=[];
function addDood(doc,page,out){const add=v=>{let u=abs(v,page);if(u&&isDood(u)&&!out.includes(u))out.push(u)};doc.querySelectorAll('iframe,embed,video,source').forEach(e=>['src','data-src','data-lazy-src','data-url','data-embed'].forEach(k=>add(e.getAttribute(k))));doc.querySelectorAll('a[href]').forEach(a=>add(a.getAttribute('href')))}
function pageLinks(d,u){d.querySelectorAll('a[href]').forEach(a=>{let h=abs(a.getAttribute('href'),u);if(!h||!same(h))return;let p=new URL(h),path=decodeURIComponent(p.pathname);if(path.startsWith(CAT)&&(/\/page\/\d+\/?$/.test(path)||p.searchParams.has('paged')||p.searchParams.has('page')||a.rel==='next'||a.closest('.pagination,.page-numbers,.nav-links'))&&!seen.has(h)&&!pages.includes(h))pages.push(h);else if(!path.startsWith(CAT)&&!/\/watch\/?/i.test(path)&&/مسلسل|الحلقة|الموسم|series|episode|season/i.test(txt(a)+' '+path))works.set(h,txt(a)||path.split('/').filter(Boolean).pop())})}
function watches(d,u){let a=[];d.querySelectorAll('a[href]').forEach(x=>{let h=abs(x.getAttribute('href'),u);if(h&&same(h)&&/watch|مشاهدة|سيرفر|السيرفر/i.test(h+' '+txt(x)))a.push(h)});return [...new Set(a)]}
function title(d,f){return txt(d.querySelector('h1'))||d.title||f||'مسلسل بدون اسم'}
async function run(){
while(pages.length&&seen.size<200&&!stop){let u=pages.shift();if(seen.has(u))continue;seen.add(u);st.textContent='صفحات التصنيف: '+seen.size+' | المسلسلات: '+works.size;let d=parse(await get(u));pageLinks(d,u);await wait(80)}
let list=[...works.entries()];
for(let i=0;i<list.length&&!stop;i++){
let [url,name]=list[i];st.textContent='فحص المسلسلات: '+(i+1)+'/'+list.length+' | نتائج Dood: '+results.length;
let d=parse(await get(url)),item={title:title(d,name),page_url:url,episodes:[],dood:[]};addDood(d,url,item.dood);
let eps=new Map();d.querySelectorAll('a[href]').forEach(a=>{let h=abs(a.getAttribute('href'),url),t=txt(a);if(h&&same(h)&&h!==url&&/الحلقة|episode|ep\.?|S\d{1,2}E\d{1,3}/i.test(t+' '+h))eps.set(h,t||'حلقة')});
for(let w of watches(d,url)){let wd=parse(await get(w));addDood(wd,w,item.dood);await wait(50)}
for(let [eu,et] of eps){if(stop)break;let ed=parse(await get(eu)),ep={title:title(ed,et),page_url:eu,dood:[]};addDood(ed,eu,ep.dood);for(let w of watches(ed,eu)){let wd=parse(await get(w));addDood(wd,w,ep.dood);await wait(50)}if(ep.dood.length)item.episodes.push(ep)}
if(item.dood.length||item.episodes.length)results.push(item);await wait(80)
}
let data={category:'Korean Series',provider:'Dood only',created:new Date().toISOString(),category_pages:seen.size,works_scanned:list.length,results_count:results.length,series:results};
let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='Korean-Series-DOOD-Only.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
st.textContent='انتهى. صفحات التصنيف: '+seen.size+' | المسلسلات: '+list.length+' | نتائج Dood: '+results.length+' | تم تنزيل الملف.';
panel.querySelector('#dx').textContent='إغلاق';panel.querySelector('#dx').onclick=()=>panel.remove()
}
run().catch(e=>st.textContent='خطأ: '+e.message)
})();