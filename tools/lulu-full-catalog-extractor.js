(()=>{'use strict';
const ORIGIN=location.origin;
if(!/^\/series\//i.test(location.pathname)){alert('افتح صفحة المسلسل في TopCinema (الرابط الذي يبدأ بـ /series/) ثم شغّل الأداة.');return;}
if(document.getElementById('lulu-full-panel')){alert('الأداة تعمل بالفعل.');return;}
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const abs=(u,b)=>{try{return new URL(u,b).href.split('#')[0]}catch{return''}};
const same=u=>{try{return new URL(u).origin===ORIGIN}catch{return false}};
const isLulu=u=>{try{return /(^|\.)((lulustream\.com)|(luplaylu\.com))$/i.test(new URL(u).hostname)}catch{return false}};
const uniq=a=>[...new Set(a.filter(Boolean))];
const S={stop:false,running:false,seriesPages:0,listPages:0,episodePages:0,success:0,failed:0,results:[],seenSeries:new Set(),seenLists:new Set(),seenEpisodes:new Set()};
const panel=document.createElement('section');panel.id='lulu-full-panel';
panel.style='position:fixed;z-index:2147483647;inset:8px 2%;max-height:92vh;overflow:auto;background:#101827;color:#fff;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;box-sizing:border-box;box-shadow:0 8px 40px #000b';
panel.innerHTML='<b style="color:#16d9c0;font-size:18px">LuluStream — استخراج مسلسل كامل</b><p id="lf-status">جاهز لقراءة المسلسل ومواسمه</p><p id="lf-detail" style="color:#cbd5e1"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="lf-start">ابدأ استخراج حلقات هذا المسلسل</button><button id="lf-save">تنزيل JSON</button><button id="lf-stop">إيقاف</button><button id="lf-close">إغلاق</button></div><pre id="lf-log" style="white-space:pre-wrap;color:#9ca3af"></pre>';
document.body.appendChild(panel);
const $=s=>panel.querySelector(s),status=$('#lf-status'),detail=$('#lf-detail'),log=$('#lf-log');
panel.querySelectorAll('button').forEach(b=>b.style='padding:9px 12px;border:0;border-radius:6px;cursor:pointer');
$('#lf-start').onclick=()=>{if(!S.running){S.running=true;run().catch(e=>{status.textContent='توقف: '+e.message;S.running=false;save()})}};
$('#lf-stop').onclick=()=>{S.stop=true;status.textContent='سيتم الإيقاف بعد المهمة الحالية.'};
$('#lf-save').onclick=save;$('#lf-close').onclick=()=>panel.remove();
function save(){
 const data={tool:'TopCinema single-series LuluStream extractor',created_at:new Date().toISOString(),source_series:location.href,stats:{series_pages:S.seriesPages,episode_list_pages:S.listPages,episode_pages_tested:S.episodePages,successful_lulu:S.success,failed:S.failed,unique_lulu_links:uniq(S.results.map(x=>x.lulu_url)).length},results:S.results};
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download='TopCinema-'+(clean(document.querySelector('h1')?.textContent)||'Series').replace(/[^\p{L}\p{N}-]+/gu,'-')+'-LuluStream.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
}
function parse(html){return new DOMParser().parseFromString(html,'text/html')}
async function getDoc(url){const r=await fetch(url,{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status+' عند '+url);return parse(await r.text())}
function seriesSeasonLinks(doc,base){
 const out=[];doc.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),base),t=clean(a.textContent);
  if(u&&same(u)&&/\/series\//i.test(new URL(u).pathname)&&/الموسم\s*\d+/i.test(t))out.push(u);
 });return uniq(out);
}
function listPageLinks(doc,base){
 const out=[];doc.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),base),t=clean(a.textContent);
  if(u&&same(u)&&/\/series\/.+\/list\/?$/i.test(new URL(u).pathname))out.push(u);
 });return uniq(out);
}
function episodeDetailLinks(doc,base){
 const out=[];doc.querySelectorAll('a[href]').forEach(a=>{
  const u=abs(a.getAttribute('href'),base),t=clean((a.textContent||'')+' '+(a.getAttribute('title')||''));
  if(!u||!same(u))return;
  const p=decodeURIComponent(new URL(u).pathname);
  if(/\/series\/|\/watch\/|\/list\/|\/nation\/|\/category\//i.test(p))return;
  if(/الحلقة|حلقة\s*\d|episode\s*\d|S\d{1,2}E\d{1,3}/i.test(t+' '+p))out.push(u);
 });return uniq(out);
}
function toWatch(u){const x=new URL(u);x.search='';x.hash='';if(!/\/watch\/?$/i.test(x.pathname))x.pathname=x.pathname.replace(/\/+$/,'')+'/watch/';return x.href}
async function discoverSeries(){
 const queue=[location.href],seasonUrls=new Set(),listUrls=new Set(),episodeUrls=new Set();
 while(queue.length&&!S.stop&&S.seenSeries.size<80){
  const batch=queue.splice(0,5).filter(u=>!S.seenSeries.has(u));if(!batch.length)continue;
  await Promise.all(batch.map(async u=>{S.seenSeries.add(u);try{
   const d=await getDoc(u);S.seriesPages++;
   seriesSeasonLinks(d,u).forEach(v=>{seasonUrls.add(v);if(!S.seenSeries.has(v)&&!queue.includes(v))queue.push(v)});
   listPageLinks(d,u).forEach(v=>listUrls.add(v));
   const automatic=new URL(u);automatic.pathname=automatic.pathname.replace(/\/+$/,'')+'/list/';listUrls.add(automatic.href);
   episodeDetailLinks(d,u).forEach(v=>episodeUrls.add(v));
  }catch(e){S.failed++}}));
  status.textContent='اكتشاف مواسم المسلسل: '+S.seriesPages+' | المواسم المكتشفة: '+seasonUrls.size;
 }
 return {seasonUrls:[...seasonUrls],listUrls:[...listUrls],episodeUrls};
}
async function collectEpisodes(listUrls,initialEpisodes){
 const all=new Set(initialEpisodes);
 const queue=listUrls.filter(u=>!S.seenLists.has(u));
 while(queue.length&&!S.stop){
  const batch=queue.splice(0,5);
  await Promise.all(batch.map(async u=>{S.seenLists.add(u);try{
   const d=await getDoc(u);S.listPages++;
   episodeDetailLinks(d,u).forEach(v=>all.add(v));
  }catch(e){S.failed++}}));
  status.textContent='قراءة قوائم الحلقات: '+S.listPages+' | الحلقات الفعلية المكتشفة: '+all.size;
 }
 return [...all];
}
function metadata(url,doc){
 const slug=decodeURIComponent(new URL(url).pathname).split('/').filter(Boolean).pop()||'';
 const s=slug.replace(/-/g,' ');
 const ep=(s.match(/(?:الحلقة|episode)\s*(\d+)/i)||[])[1]||'';
 const sn=(s.match(/الموسم\s*(\d+)/i)||[])[1]||'';
 let name=s.split(/\s+الموسم|\s+الحلقة|\s+season|\s+episode/i)[0]||'';
 name=name.replace(/^مسلسل\s*/,'').trim();
 const h=clean(doc.querySelector('h1')?.textContent);
 const title=(h&&!/topcinema|توب\s*سينما/i.test(h))?h:'';
 return {series:name||title,season:sn?'الموسم '+sn:'',episode_number:ep,episode_title:title||s,episode_url:url};
}
function luluButtons(doc){
 const roots=[...doc.querySelectorAll('.watch--servers--list,[class*="servers"],[class*="server-list"]')];
 const nodes=roots.flatMap(r=>[...r.querySelectorAll('a,button,[role="button"],.server--item,[class*="server"]')]);
 return [...new Set(nodes)].filter(el=>/lulu\s*stream/i.test(clean(el.textContent)+' '+clean(el.getAttribute('title'))+' '+clean(el.getAttribute('data-server'))));
}
function makeFrame(){const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style='position:fixed;left:-10px;bottom:-10px;width:2px;height:2px;opacity:.01;pointer-events:none;border:0';document.body.appendChild(f);return f}
async function loadFresh(frame,url){
 const target=new URL(url);frame.src=url;const deadline=Date.now()+18000;
 while(Date.now()<deadline&&!S.stop){
  await sleep(120);
  try{const w=frame.contentWindow,d=frame.contentDocument;if(!w||!d)continue;const cur=new URL(w.location.href);
   if(cur.origin===target.origin&&cur.pathname.replace(/\/+$/,'')===target.pathname.replace(/\/+$/,'')&&d.readyState==='complete'&&d.querySelector('.watch--servers--list,[class*="servers"]'))return d;
  }catch(e){}
 }
 throw Error('لم يتم تأكيد تحميل صفحة المشاهدة الجديدة؛ تم تجاهل الإطار القديم.');
}
async function extractOne(url){
 const r={...metadata(url,document),episode_url:url,lulu_url:'',status:'failed',reason:''},frame=makeFrame();
 try{
  const doc=await loadFresh(frame,url);Object.assign(r,metadata(url,doc));
  const buttons=luluButtons(doc);if(!buttons.length)throw Error('لم يظهر خيار LuluStream في قائمة الحلقة.');
  const player=()=>doc.querySelector('.player--iframe iframe,.player iframe,iframe[src]');
  const before=player()?.getAttribute('src')||player()?.src||'';
  buttons[0].click();const deadline=Date.now()+12000;let found='';
  while(Date.now()<deadline&&!S.stop){await sleep(180);const p=player(),src=p&&(p.getAttribute('src')||p.src)||'';if(src&&src!==before&&isLulu(src)){found=abs(src,url);break}}
  if(!found)throw Error('لم يتحول المشغل إلى رابط Lulu جديد بعد الاختيار؛ لم تُسجل نتيجة غير مؤكدة.');
  r.lulu_url=found;r.status='success';r.reason='';
 }catch(e){r.reason=e.message}finally{frame.remove()}
 return r;
}
async function run(){
 status.textContent='المرحلة 1/3: قراءة صفحة المسلسل وجمع جميع المواسم...';
 const found=await discoverSeries();if(S.stop)throw Error('أوقفت العملية');
 status.textContent='المرحلة 2/3: فتح قوائم كل موسم وجمع الحلقات...';
 const episodeDetails=await collectEpisodes(found.listUrls,found.episodeUrls);
 const urls=uniq(episodeDetails.map(toWatch));if(!urls.length){S.running=false;status.textContent='لم أجد روابط حلقات في صفحة المسلسل أو قوائم مواسمه.';return}
 status.textContent='المرحلة 3/3: اختبار مشغّل LuluStream لكل حلقة...';
 let cursor=0;const concurrency=2;
 await Promise.all(Array.from({length:concurrency},async()=>{while(!S.stop){const i=cursor++;if(i>=urls.length)break;const u=urls[i];if(S.seenEpisodes.has(u))continue;S.seenEpisodes.add(u);
  const r=await extractOne(u);S.results.push(r);S.episodePages++;if(r.status==='success')S.success++;else S.failed++;
  status.textContent='فحص الحلقات: '+S.episodePages+' / '+urls.length+' | روابط Lulu مؤكدة: '+S.success;
  detail.textContent=(r.series||'اسم غير متوفر')+' | '+(r.season||'موسم غير محدد')+' | الحلقة '+(r.episode_number||'?')+' — '+r.reason;
  log.textContent='صفحات المواسم: '+S.seriesPages+'\nقوائم الحلقات: '+S.listPages+'\nالحلقات المكتشفة: '+urls.length+'\nالحلقات المختبرة: '+S.episodePages+'\nروابط Lulu المؤكدة: '+S.success+'\nإخفاقات: '+S.failed+'\nروابط Lulu الفريدة: '+uniq(S.results.map(x=>x.lulu_url)).length;
 } }));
 save();S.running=false;status.textContent=(S.stop?'توقف بناءً على طلبك. ':'اكتمل استخراج هذا المسلسل. ')+'الحلقات المختبرة: '+S.episodePages+' | روابط Lulu التي انتقل إليها المشغل فعلياً: '+S.success+'. تم تنزيل JSON.';
}
})();