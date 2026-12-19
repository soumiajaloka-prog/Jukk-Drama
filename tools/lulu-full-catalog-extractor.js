(()=>{'use strict';
const ORIGIN=location.origin, CATEGORY='/nation/كوريا-الجنوبية/';
if(!decodeURIComponent(location.pathname).startsWith(CATEGORY)){alert('افتح صفحة تصنيف كوريا الجنوبية في TopCinema أولاً.');return;}
if(document.getElementById('lulu-full-panel')){alert('المستخرج يعمل بالفعل.');return;}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const abs=(u,b)=>{try{return new URL(u,b).href.split('#')[0]}catch{return''}};
const isSame=u=>{try{return new URL(u).origin===ORIGIN}catch{return false}};
const isLulu=u=>{try{return /(^|\.)((lulustream\.com)|(luplaylu\.com))$/i.test(new URL(u).hostname)}catch{return false}};
const uniq=a=>[...new Set(a.filter(Boolean))];
const state={stop:false,categoryPages:0,seriesPages:0,watchPages:0,success:0,failed:0,results:[],seenCategory:new Set(),seenSeries:new Set(),seenWatch:new Set()};
const categoryWatches=new Set(),categoryDetails=new Set();
const panel=document.createElement('section');panel.id='lulu-full-panel';panel.style='position:fixed;z-index:2147483647;inset:8px 2%;max-height:92vh;overflow:auto;background:#101827;color:#fff;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;box-sizing:border-box;box-shadow:0 8px 40px #000b';
panel.innerHTML='<b style="color:#16d9c0;font-size:18px">LuluStream — استخراج كامل التصنيف</b><p id="lf-status">جاهز للبدء</p><p id="lf-detail" style="color:#cbd5e1"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="lf-start">ابدأ استخراج جميع الحلقات</button><button id="lf-save">تنزيل النتائج الحالية JSON</button><button id="lf-stop">إيقاف آمن</button><button id="lf-close">إغلاق اللوحة</button></div><pre id="lf-log" style="white-space:pre-wrap;color:#9ca3af"></pre>';
document.body.appendChild(panel);
const status=panel.querySelector('#lf-status'),detail=panel.querySelector('#lf-detail'),log=panel.querySelector('#lf-log');
panel.querySelectorAll('button').forEach(b=>b.style='padding:9px 12px;border:0;border-radius:6px;cursor:pointer');
panel.querySelector('#lf-start').onclick=()=>{if(!state.running){state.running=true;run().catch(e=>{status.textContent='توقف بخطأ: '+e.message;state.running=false;save()})}};
panel.querySelector('#lf-stop').onclick=()=>{state.stop=true;status.textContent='طلبت الإيقاف؛ سيحفظ ما جُمع حتى الآن.'};
panel.querySelector('#lf-save').onclick=save;
panel.querySelector('#lf-close').onclick=()=>panel.remove();
function save(){
 const payload={tool:'TopCinema LuluStream full catalog extractor',created_at:new Date().toISOString(),category:location.href,stats:{category_pages:state.categoryPages,series_pages:state.seriesPages,watch_pages:state.watchPages,successful_lulu:state.success,failed:state.failed,unique_lulu_links:uniq(state.results.map(x=>x.lulu_url)).length},results:state.results};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='TopCinema-LuluStream-Full-Catalog.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
}
function parse(html){return new DOMParser().parseFromString(html,'text/html')}
function links(doc,base,selector='a[href]'){return uniq([...doc.querySelectorAll(selector)].map(a=>abs(a.getAttribute('href'),base)).filter(isSame))}
async function getDoc(url){const r=await fetch(url,{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status+' '+url);return parse(await r.text())}
function categoryLinks(doc,base){
 const p=new URL(base),out=[];
 doc.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),base);if(!u||!isSame(u))return;const x=new URL(u),path=decodeURIComponent(x.pathname);
 if(path.startsWith(CATEGORY)&&(/\/page\/\d+\/?$/i.test(path)||x.searchParams.has('paged')||x.searchParams.has('page')||a.rel==='next'||/التالي|next/i.test(clean(a.textContent))))out.push(u);
 });
 return uniq(out);
}
function seriesLinks(doc,base){
 return uniq(links(doc,base).filter(u=>{const p=decodeURIComponent(new URL(u).pathname);return /\/series\//i.test(p)&&u!==base}));
}
function watchLinks(doc,base){
 return uniq(links(doc,base).filter(u=>/\/watch\/?$/i.test(new URL(u).pathname)));
}
function episodeDetailLinks(doc,base){
 const out=[];
 doc.querySelectorAll('a[href]').forEach(a=>{
  const u=abs(a.getAttribute('href'),base),t=clean(a.textContent||a.title),p=u?decodeURIComponent(new URL(u).pathname):'';
  if(!u||!isSame(u)||/\/watch\/?$/i.test(p)||/\/series\//i.test(p)||/\/nation\//i.test(p)||/\/category\//i.test(p))return;
  if(/الحلقة|حلقة\s*\d|episode\s*\d|S\d{1,2}E\d{1,3}/i.test(t+' '+p))out.push(u);
 });
 return uniq(out);
}
function toWatchUrl(detailUrl){
 const u=new URL(detailUrl);u.hash='';u.search='';u.pathname=u.pathname.replace(/\/+$/,'')+'/watch/';return u.href;
}
async function crawl(seed,kind){
 const queue=[seed],seen=kind==='category'?state.seenCategory:state.seenSeries,all=new Set(),watch=new Set();
 const max=kind==='category'?1500:20000,workers=8;
 while(queue.length&&!state.stop&&seen.size<max){
  const batch=queue.splice(0,workers).filter(u=>!seen.has(u));
  if(!batch.length)continue;
  await Promise.all(batch.map(async url=>{
   seen.add(url);
   try{
    const d=await getDoc(url);
    if(kind==='category'){
     state.categoryPages++;
     categoryLinks(d,url).forEach(v=>{if(!seen.has(v)&&!queue.includes(v))queue.push(v)});
     watchLinks(d,url).forEach(v=>categoryWatches.add(v));
     episodeDetailLinks(d,url).forEach(v=>categoryDetails.add(v));
     seriesLinks(d,url).forEach(v=>all.add(v));
    }else{
     state.seriesPages++;
     watchLinks(d,url).forEach(v=>watch.add(v));
     seriesLinks(d,url).forEach(v=>{if(!seen.has(v)&&!queue.includes(v))queue.push(v)});
    }
   }catch(e){state.failed++}
  }));
  status.textContent=(kind==='category'?'فحص صفحات التصنيف: ':'فحص صفحات المسلسلات والمواسم: ')+(kind==='category'?state.categoryPages:state.seriesPages);
  detail.textContent='صفحات متبقية في الطابور: '+queue.length+' | روابط الحلقات التي عُثر عليها: '+watch.size;
 }
 return kind==='category'?[...all]:[...watch];
}
function getMeta(doc,url){
 const title=clean(doc.querySelector('h1')?.textContent||doc.title).replace(/\s*[-|].*$/,'');
 const crumbs=[...doc.querySelectorAll('.breadcrumbs a[href*="/series/"],#mpbreadcrumbs a[href*="/series/"]')].map(a=>clean(a.textContent)).filter(Boolean);
 const all=clean((doc.querySelector('.episodes--buttons .current')?.textContent||'')+' '+title);
 const ep=(all.match(/(?:الحلقة|episode|ep\.?)\s*#?\s*(\d+)/i)||[])[1]||'';
 const seasonText=crumbs.length>1?crumbs[crumbs.length-1]:'';
 const seriesText=crumbs.length>1?crumbs[0]:(crumbs[0]||title);
 const season=(seasonText.match(/الموسم\s*(\d+)/i)||title.match(/الموسم\s*(\d+)/i)||[])[1]||'';
 return {series:seriesText,season:season?('الموسم '+season):seasonText,episode_number:ep,episode_title:title,episode_url:url};
}
function createFrame(){
 const f=document.createElement('iframe');f.style='position:fixed;left:2px;bottom:2px;width:3px;height:3px;opacity:.01;pointer-events:none;border:0;z-index:2147483646';document.body.appendChild(f);return f;
}
async function waitLoad(frame,url){
 frame.src=url;
 for(let i=0;i<100&&!state.stop;i++){
  try{const d=frame.contentDocument;if(d&&d.readyState!=='loading'&&d.querySelector('.watch--servers--list'))return;}
  catch(e){}
  await sleep(100);
 }
 throw Error('لم تكتمل صفحة الحلقة أو لم تظهر قائمة السيرفرات خلال 10 ثوانٍ');
}
async function probe(url,frame){
 const result={episode_url:url,series:'',season:'',episode_number:'',episode_title:'',lulu_url:'',status:'not_found',reason:''};
 try{
  await waitLoad(frame,url);
  const doc=frame.contentDocument;
  if(!doc||!doc.querySelector('.watch--servers--list'))throw Error('تعذر قراءة صفحة الحلقة أو لم تظهر قائمة السيرفرات');
  Object.assign(result,getMeta(doc,url));
  const buttons=[...doc.querySelectorAll('.watch--servers--list .server--item')];
  const lulu=buttons.find(el=>/lulu\s*stream/i.test(clean(el.textContent)));
  if(!lulu)throw Error('قائمة السيرفرات لا تحتوي LuluStream');
  if(!doc.querySelector('.player--iframe iframe'))throw Error('لم يظهر إطار المشغل');
  lulu.click();
  let final='';
  for(let i=0;i<50&&!state.stop;i++){
   await sleep(160);
   const current=doc.querySelector('.player--iframe iframe');
   const src=current&&(current.getAttribute('src')||current.src)||'';
   if(isLulu(src)){final=abs(src,url);break;}
  }
  if(!final)throw Error('تم الضغط على LuluStream لكن لم يتحول المشغل إلى رابط Lulu خلال 8 ثوانٍ');
  result.lulu_url=final;result.status='success';
 }catch(e){result.reason=e.message}
 return result;
}
async function processWatches(urls){
 let cursor=0;const concurrency=4;
 const workers=Array.from({length:concurrency},async()=>{
  const frame=createFrame();
  try{
   while(!state.stop){
    const i=cursor++;if(i>=urls.length)break;
    const url=urls[i];if(state.seenWatch.has(url))continue;state.seenWatch.add(url);
    const r=await probe(url,frame);state.results.push(r);state.watchPages++;
    if(r.status==='success')state.success++;else state.failed++;
    status.textContent='اختبار الحلقات: '+state.watchPages+' / '+urls.length+' — روابط Lulu الناجحة: '+state.success;
    detail.textContent='الحلقة الحالية: '+r.episode_title+' | '+r.reason;
    log.textContent='صفحات التصنيف: '+state.categoryPages+'\nصفحات المسلسلات/المواسم: '+state.seriesPages+'\nالحلقات المكتشفة: '+urls.length+'\nتم اختبارها: '+state.watchPages+'\nروابط Lulu المستخرجة: '+state.success+'\nلم تنجح: '+state.failed;
   }
  }finally{frame.remove()}
 });
 await Promise.all(workers);
}
async function run(){
 status.textContent='المرحلة 1/3: جمع كل صفحات تصنيف كوريا الجنوبية...';
 const categorySeeds=await crawl(location.href,'category');
 if(state.stop)throw Error('أوقف المستخدم العملية أثناء فحص التصنيف');
 let watches=[...categoryWatches];
 if(!watches.length&&categoryDetails.size){
  watches=[...categoryDetails].map(toWatchUrl);
 }
 if(!watches.length){
  status.textContent='لم تظهر روابط حلقات في صفحات التصنيف؛ سأفحص صفحات المسلسلات والمواسم كمسار بديل...';
  watches=await crawlManySeries(categorySeeds);
 }
 if(state.stop)throw Error('أوقف المستخدم العملية أثناء جمع الحلقات');
 const urls=uniq(watches);
 if(!urls.length){status.textContent='لم يتم العثور على روابط حلقات. لم يتم إنشاء ملف فارغ على أنه نجاح.';state.running=false;return}
 status.textContent='المرحلة 3/3: اختيار LuluStream من قائمة كل حلقة واستخراج رابط المشغل...';
 await processWatches(urls);
 save();state.running=false;
 status.textContent='انتهى الفحص. حلقات مختبرة: '+state.watchPages+' | روابط Lulu المستخرجة: '+state.success+' | إخفاقات: '+state.failed+'. تم تنزيل JSON.';
}
async function crawlManySeries(seeds){
 const queue=uniq(seeds),seen=state.seenSeries,watch=new Set(),workers=8,max=20000;
 while(queue.length&&!state.stop&&seen.size<max){
  const batch=queue.splice(0,workers).filter(u=>!seen.has(u));if(!batch.length)continue;
  await Promise.all(batch.map(async url=>{
   seen.add(url);
   try{const d=await getDoc(url);state.seriesPages++;watchLinks(d,url).forEach(v=>watch.add(v));seriesLinks(d,url).forEach(v=>{if(!seen.has(v)&&!queue.includes(v))queue.push(v)})}
   catch(e){state.failed++}
  }));
  status.textContent='فحص صفحات المسلسلات/المواسم: '+state.seriesPages;
  detail.textContent='روابط الحلقات المكتشفة: '+watch.size+' | صفحات متبقية: '+queue.length;
 }
 return [...watch];
}
})();