(()=>{'use strict';
const ORIGIN=location.origin, CATEGORY='/nation/كوريا-الجنوبية/';
if(!decodeURIComponent(location.pathname).startsWith(CATEGORY)){alert('افتح تصنيف كوريا الجنوبية في TopCinema أولاً.');return;}
if(document.getElementById('lulu-full-panel')){alert('المستخرج يعمل بالفعل.');return;}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const abs=(u,b)=>{try{return new URL(u,b).href.split('#')[0]}catch{return''}};
const same=u=>{try{return new URL(u).origin===ORIGIN}catch{return false}};
const isLulu=u=>{try{return /(^|\.)((lulustream\.com)|(luplaylu\.com))$/i.test(new URL(u).hostname)}catch{return false}};
const uniq=a=>[...new Set(a.filter(Boolean))];
const S={stop:false,running:false,categoryPages:0,watchPages:0,success:0,failed:0,results:[],seenCat:new Set(),seenWatch:new Set()};
const details=new Set(),watchSet=new Set();
const panel=document.createElement('section');panel.id='lulu-full-panel';
panel.style='position:fixed;z-index:2147483647;inset:8px 2%;max-height:92vh;overflow:auto;background:#101827;color:#fff;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;box-sizing:border-box;box-shadow:0 8px 40px #000b';
panel.innerHTML='<b style="color:#16d9c0;font-size:18px">LuluStream — استخراج روابط الحلقات</b><p id="lf-status">جاهز</p><p id="lf-detail" style="color:#cbd5e1"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="lf-start">ابدأ استخراج جميع الصفحات</button><button id="lf-save">تنزيل JSON</button><button id="lf-stop">إيقاف</button><button id="lf-close">إغلاق</button></div><pre id="lf-log" style="white-space:pre-wrap;color:#9ca3af"></pre>';
document.body.appendChild(panel);
const $=s=>panel.querySelector(s),status=$('#lf-status'),detail=$('#lf-detail'),log=$('#lf-log');
panel.querySelectorAll('button').forEach(b=>b.style='padding:9px 12px;border:0;border-radius:6px;cursor:pointer');
$('#lf-start').onclick=()=>{if(!S.running){S.running=true;run().catch(e=>{status.textContent='توقف: '+e.message;S.running=false;save()})}};
$('#lf-stop').onclick=()=>{S.stop=true;status.textContent='جارٍ الإيقاف الآمن بعد المهمة الحالية...'};
$('#lf-save').onclick=save;$('#lf-close').onclick=()=>panel.remove();
function save(){
 const data={tool:'TopCinema LuluStream verified extractor',created_at:new Date().toISOString(),category:location.href,stats:{category_pages:S.categoryPages,watch_pages:S.watchPages,successful_lulu:S.success,failed:S.failed,unique_lulu_links:uniq(S.results.map(x=>x.lulu_url)).length},results:S.results};
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download='TopCinema-LuluStream-Full-Catalog.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
}
function parse(html){return new DOMParser().parseFromString(html,'text/html')}
async function getDoc(url){const r=await fetch(url,{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return parse(await r.text())}
function categoryPageLinks(doc,base){
 const out=[];doc.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),base);if(!u||!same(u))return;const p=decodeURIComponent(new URL(u).pathname);
 if(p.startsWith(CATEGORY)&&(/\/page\/\d+\/?$/i.test(p)||a.rel==='next'||/التالي|next/i.test(clean(a.textContent))))out.push(u);
 });return uniq(out);
}
function detailLinks(doc,base){
 const out=[];doc.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),base);if(!u||!same(u))return;
 const p=decodeURIComponent(new URL(u).pathname),t=clean((a.textContent||'')+' '+(a.getAttribute('title')||''));
 if(/\/watch\/?$/i.test(p)||/\/nation\/|\/category\/|\/page\/\d+/i.test(p))return;
 if(/الحلقة|حلقة\s*\d|episode\s*\d|S\d{1,2}E\d{1,3}/i.test(t+' '+p))out.push(u);
 });return uniq(out);
}
function watchLinks(doc,base){return uniq([...doc.querySelectorAll('a[href]')].map(a=>abs(a.getAttribute('href'),base)).filter(u=>u&&same(u)&&/\/watch\/?$/i.test(new URL(u).pathname)))}
function toWatch(u){const x=new URL(u);x.search='';x.hash='';if(!/\/watch\/?$/i.test(x.pathname))x.pathname=x.pathname.replace(/\/+$/,'')+'/watch/';return x.href}
async function crawlCategory(){
 const queue=[location.href];
 while(queue.length&&!S.stop&&S.seenCat.size<1200){
  const batch=queue.splice(0,6).filter(u=>!S.seenCat.has(u));if(!batch.length)continue;
  await Promise.all(batch.map(async u=>{S.seenCat.add(u);try{
   const d=await getDoc(u);S.categoryPages++;
   categoryPageLinks(d,u).forEach(v=>{if(!S.seenCat.has(v)&&!queue.includes(v))queue.push(v)});
   watchLinks(d,u).forEach(v=>watchSet.add(v));
   detailLinks(d,u).forEach(v=>details.add(v));
  }catch(e){S.failed++}}));
  status.textContent='جمع صفحات التصنيف: '+S.categoryPages;
  detail.textContent='صفحات الحلقات: '+(watchSet.size+details.size)+' | صفحات تصنيف متبقية: '+queue.length;
 }
}
function metadataFromUrl(url,doc){
 const slug=decodeURIComponent(new URL(url).pathname).split('/').filter(Boolean).pop()||'';
 const s=slug.replace(/-/g,' ');
 const ep=(s.match(/(?:الحلقة|episode)\s*(\d+)/i)||[])[1]||'';
 const sn=(s.match(/الموسم\s*(\d+)/i)||[])[1]||'';
 let name=s.split(/\s+الموسم|\s+الحلقة|\s+season|\s+episode/i)[0]||'';
 name=name.replace(/^مسلسل\s*/,'').replace(/^فيلم\s*/,'').trim();
 const h=clean(doc.querySelector('h1')?.textContent);
 const title=(h&&!/topcinema|توب\s*سينما/i.test(h))?h:'';
 return {series:name||title,season:sn?'الموسم '+sn:'',episode_number:ep,episode_title:title||s,episode_url:url};
}
function getServerElements(doc){
 const roots=[...doc.querySelectorAll('.watch--servers--list,[class*="servers"],[class*="server-list"]')];
 const nodes=roots.flatMap(r=>[...r.querySelectorAll('a,button,[role="button"],.server--item,[class*="server"]')]);
 return [...new Set(nodes)].filter(el=>/lulu\s*stream/i.test(clean(el.textContent)+' '+clean(el.getAttribute('title'))+' '+clean(el.getAttribute('data-server'))));
}
function makeFrame(){
 const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');
 f.style='position:fixed;left:-10px;bottom:-10px;width:2px;height:2px;opacity:.01;pointer-events:none;border:0';document.body.appendChild(f);return f;
}
async function loadFreshFrame(frame,url){
 const target=new URL(url);let loaded=false;
 const onload=()=>{loaded=true};frame.addEventListener('load',onload,{once:true});frame.src=url;
 const deadline=Date.now()+18000;
 while(Date.now()<deadline&&!S.stop){
  await sleep(120);
  try{
   const w=frame.contentWindow,d=frame.contentDocument;
   if(!w||!d)continue;
   const current=new URL(w.location.href);
   const path=current.pathname.replace(/\/+$/,'');
   const expected=target.pathname.replace(/\/+$/,'');
   if(current.origin===target.origin&&path===expected&&d.readyState==='complete'&&d.querySelector('.watch--servers--list, [class*="servers"]'))return d;
  }catch(e){}
 }
 throw Error('لم يتم تأكيد تحميل صفحة المشاهدة الجديدة؛ تم رفض قراءة أي إطار قديم.');
}
async function extractOne(url){
 const r={...metadataFromUrl(url,document),episode_url:url,lulu_url:'',status:'failed',reason:''};
 const frame=makeFrame();
 try{
  const doc=await loadFreshFrame(frame,url);
  Object.assign(r,metadataFromUrl(url,doc));
  const servers=getServerElements(doc);
  if(!servers.length)throw Error('لم يظهر خيار LuluStream في قائمة هذه الحلقة.');
  const player=()=>doc.querySelector('.player--iframe iframe, .player iframe, iframe[src]');
  const before=player()?.getAttribute('src')||player()?.src||'';
  servers[0].click();
  const deadline=Date.now()+12000;let found='';
  while(Date.now()<deadline&&!S.stop){
   await sleep(180);
   const p=player(),src=p&&(p.getAttribute('src')||p.src)||'';
   if(src&&src!==before&&isLulu(src)){found=abs(src,url);break}
  }
  if(!found)throw Error('تم اختيار LuluStream لكن لم يتغير إطار المشغل إلى رابط Lulu جديد؛ لم تُسجل نتيجة قديمة.');
  r.lulu_url=found;r.status='success';r.reason='';
 }catch(e){r.reason=e.message}
 finally{frame.remove()}
 return r;
}
async function run(){
 status.textContent='المرحلة 1/2: قراءة صفحات التصنيف وترقيم الصفحات...';
 await crawlCategory();
 if(S.stop)throw Error('أوقفت العملية');
 let urls=[...watchSet];
 if(!urls.length)urls=[...details].map(toWatch);
 else details.forEach(u=>urls.push(toWatch(u)));
 urls=uniq(urls);
 if(!urls.length){S.running=false;status.textContent='لم أجد روابط حلقات قابلة للفحص في صفحات التصنيف. لم أعتبر ذلك نجاحاً.';return}
 status.textContent='المرحلة 2/2: فتح صفحة مستقلة لكل حلقة واختيار LuluStream...';
 let cursor=0;const concurrency=2;
 await Promise.all(Array.from({length:concurrency},async()=>{
  while(!S.stop){
   const i=cursor++;if(i>=urls.length)break;
   const u=urls[i];if(S.seenWatch.has(u))continue;S.seenWatch.add(u);
   const r=await extractOne(u);S.results.push(r);S.watchPages++;
   if(r.status==='success')S.success++;else S.failed++;
   status.textContent='تم فحص '+S.watchPages+' / '+urls.length+' | LuluStream مؤكد: '+S.success;
   detail.textContent=(r.series||'اسم غير مستخرج')+' | '+(r.season||'')+' | الحلقة '+(r.episode_number||'?')+' — '+r.reason;
   log.textContent='صفحات التصنيف: '+S.categoryPages+'\nصفحات الحلقات المختبرة: '+S.watchPages+'\nروابط Lulu المؤكدة: '+S.success+'\nإخفاقات/لم يظهر Lulu: '+S.failed+'\nروابط Lulu الفريدة: '+uniq(S.results.map(x=>x.lulu_url)).length;
  }
 }));
 save();S.running=false;
 status.textContent=(S.stop?'توقف بناءً على طلبك. ':'اكتمل الفحص. ')+'حلقات مختبرة: '+S.watchPages+' | روابط LuluStream التي تغير إليها المشغل فعلياً: '+S.success+'. تم تنزيل JSON.';
}
})();