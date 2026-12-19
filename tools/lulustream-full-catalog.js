(()=> {
'use strict';
const ROOT=location.origin, CATEGORY='/nation/كوريا-الجنوبية/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const abs=(u,b)=>{try{return new URL(u,b).href}catch{return ''}};
const same=u=>{try{return new URL(u).origin===ROOT}catch{return false}};
const uniq=a=>[...new Set(a.filter(Boolean))];
const num=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
if(!decodeURIComponent(location.pathname).startsWith(CATEGORY)){alert('افتح صفحة تصنيف كوريا الجنوبية في TopCinema أولاً.');return}
if(document.getElementById('lulu-full-panel')){alert('أداة الجمع تعمل بالفعل.');return}
const panel=document.createElement('div');
panel.id='lulu-full-panel';
panel.style='position:fixed;z-index:2147483647;inset:8px 2%;max-height:92vh;overflow:auto;background:#101827;color:#fff;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;box-sizing:border-box;box-shadow:0 8px 40px #000b';
panel.innerHTML='<b style="color:#16d9c0;font-size:17px">LULUSTREAM — FULL KOREAN CATALOG</b><p id="lf-status">بدء الفحص...</p><p id="lf-detail" style="color:#cbd5e1"></p><button id="lf-stop" style="padding:9px 16px">إيقاف وحفظ النتائج</button><button id="lf-hide" style="padding:9px 16px;margin-inline-start:8px">إخفاء اللوحة</button><pre id="lf-log" style="white-space:pre-wrap;color:#9ca3af"></pre>';
document.body.appendChild(panel);
const status=panel.querySelector('#lf-status'),detail=panel.querySelector('#lf-detail'),log=panel.querySelector('#lf-log');
let stopped=false,finished=false;
panel.querySelector('#lf-stop').onclick=()=>{stopped=true;status.textContent='سيتم إيقاف الفحص وحفظ ما جُمع حتى الآن...'};
panel.querySelector('#lf-hide').onclick=()=>panel.remove();
const stats={categoryPages:0,detailPages:0,seasonPages:0,episodePages:0,watchPages:0,luluClicks:0,foundEmbeds:0,missingLulu:0,errors:0};
const errors=[],records=new Map(),detailQueue=[],queued=new Set(),watchQueue=[];
const addDetail=u=>{if(u&&same(u)&&!queued.has(u)&&!/\/watch(?:\/|$)/i.test(new URL(u).pathname)){queued.add(u);detailQueue.push(u)}};
const get=async u=>{try{const r=await fetch(u,{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return await r.text()}catch(e){stats.errors++;if(errors.length<100)errors.push({url:u,error:String(e.message||e)});return ''}};
const parse=s=>new DOMParser().parseFromString(s,'text/html');
function pageTitle(d){return clean(d.querySelector('meta[property="og:title"]')?.content||d.querySelector('h1')?.textContent||d.title||'')}
function isEpisode(a,u){return /الحلقة|حلقة|episode|episodes/i.test(clean(a.textContent||a.title)+' '+u)&&!/\/watch(?:\/|$)|download|تحميل/i.test(u)}
function isSeason(a,u){return /الموسم|season/i.test(clean(a.textContent||a.title)+' '+u)&&same(u)}
function episodeLinks(d,b){const out=[];d.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),b);if(u&&same(u)&&u!==b&&isEpisode(a,u))out.push(u)});return uniq(out)}
function seasonLinks(d,b){const out=[];d.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),b);if(u&&u!==b&&isSeason(a,u)&&!/\/watch(?:\/|$)/i.test(u))out.push(u)});return uniq(out)}
function seriesLink(d,b,name){let found='';d.querySelectorAll('a[href]').forEach(a=>{if(found)return;const u=abs(a.getAttribute('href'),b),t=clean(a.textContent||a.title);if(!u||!same(u)||u===b||/الحلقة|حلقة|الموسم|season|episode|watch|download|تحميل/i.test(t+' '+u))return;if(name&&t.toLowerCase().includes(name.toLowerCase()))found=u});return found}
function watchLink(d,b){const a=[...d.querySelectorAll('a[href]')].find(x=>{const u=abs(x.getAttribute('href'),b);return u&&same(u)&&(/\/watch(?:\/|$)/i.test(new URL(u).pathname)||/مشاهدة الان|صفحة المشاهدة/i.test(clean(x.textContent)))});return a?abs(a.getAttribute('href'),b):''}
function categoryPages(d,b){const out=[];d.querySelectorAll('a[href]').forEach(a=>{const u=abs(a.getAttribute('href'),b);if(!u||!same(u))return;const p=decodeURIComponent(new URL(u).pathname);if(p.startsWith(CATEGORY)&&(/\/page\/\d+\/?$/i.test(p)||new URL(u).searchParams.has('paged')||new URL(u).searchParams.has('page')))out.push(u)});return uniq(out)}
function titleInfo(title,url){
 let t=clean(title).replace(/\s*[-|–]\s*توب سينما.*$/i,'');
 let sm=t.match(/الموسم\s*(الأول|الاول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|\d+)/i);
 let em=t.match(/(?:الحلقة|حلقة)\s*(\d+)/i);
 const words={'الأول':1,'الاول':1,'الثاني':2,'الثالث':3,'الرابع':4,'الخامس':5,'السادس':6,'السابع':7,'الثامن':8,'التاسع':9,'العاشر':10};
 let season=sm?(words[sm[1]]||Number(num(sm[1]))||null):null;
 let episode=em?(Number(num(em[1]))||null):null;
 let series=t.replace(/\s*الموسم\s*.*$/i,'').replace(/\s*(?:الحلقة|حلقة)\s*\d+.*$/i,'').replace(/^مسلسل\s*/,'').trim();
 if(!series)series=t||url;
 return {title:t,series,season,episode};
}
function collectLulu(doc,base,set){
 const save=v=>{
  if(!v)return;
  let s=String(v).replace(/&amp;/gi,'&').replace(/\\\//g,'/').replace(/\\u002f/gi,'/').replace(/\\u003a/gi,':');
  const re=/(?:https?:)?\/\/[^\s"'<>\\]+/ig;
  for(const m of s.matchAll(re)){let u=abs(m[0],base);try{const x=new URL(u);if(/(^|\.)lulustream\.com$/i.test(x.hostname))set.add(x.href.replace(/[),.;]+$/,''))}catch{}}
 };
 try{
  save(doc.documentElement.outerHTML);
  doc.querySelectorAll('iframe,embed,video,source,a[href],[src],[data-src],[data-url],[data-embed],[data-server],[data-link],[data-player],script').forEach(e=>{
   ['src','href','data-src','data-url','data-embed','data-server','data-link','data-player','srcdoc'].forEach(k=>save(e.getAttribute(k)));
   if(e.tagName==='SCRIPT')save(e.textContent);
  });
 }catch{}
}
async function probeLulu(task,frame){
 const result=records.get(task.detail_url);
 if(!result)return;
 frame.src=task.watch_url;
 await new Promise(resolve=>{let done=false;const finish=()=>{if(done)return;done=true;resolve()};frame.onload=()=>setTimeout(finish,700);setTimeout(finish,6500)});
 if(stopped)return;
 let doc;try{doc=frame.contentDocument;if(!doc)throw Error('watch page not readable')}catch(e){result.status='watch_page_not_readable';return}
 const found=new Set();collectLulu(doc,task.watch_url,found);
 let targets=[...doc.querySelectorAll('button,a,[role="button"],[onclick],[data-server],[data-embed],[data-src],li')].filter(e=>{
  const s=clean(e.innerText||e.textContent)+' '+[...e.attributes].map(a=>a.value).join(' ');
  return /lulu\s*stream|lulustream/i.test(s);
 }).slice(0,5);
 if(!targets.length)targets=[...doc.querySelectorAll('div,span')].filter(e=>/lulu\s*stream|lulustream/i.test(clean(e.innerText||e.textContent))).slice(0,3);
 if(targets.length){
  try{targets[0].click();stats.luluClicks++;await sleep(1250);doc=frame.contentDocument;if(doc)collectLulu(doc,task.watch_url,found)}catch(e){stats.errors++}
 }
 const urls=[...found];
 const embeds=urls.filter(u=>/\/e\//i.test(new URL(u).pathname));
 result.embed_url=embeds[0]||'';
 result.lulu_urls=urls;
 result.status=result.embed_url?'embed_found':(urls.length?'lulu_url_found_not_embed':(targets.length?'lulu_clicked_no_url':'lulu_server_not_found'));
 if(result.embed_url)stats.foundEmbeds++;else stats.missingLulu++;
}
function exportData(){
 const list=[...records.values()];
 const grouped={};
 for(const r of list){
  const name=r.series||'غير معروف';
  if(!grouped[name])grouped[name]={series:name,series_url:r.series_url||'',seasons:{}};
  const sk=r.season==null?'غير محدد':String(r.season);
  if(!grouped[name].seasons[sk])grouped[name].seasons[sk]={season:r.season,episodes:[]};
  grouped[name].seasons[sk].episodes.push({episode:r.episode,title:r.title,detail_url:r.detail_url,watch_url:r.watch_url,embed_url:r.embed_url,status:r.status});
 }
 Object.values(grouped).forEach(s=>Object.values(s.seasons).forEach(se=>se.episodes.sort((a,b)=>(a.episode||9999)-(b.episode||9999))));
 const data={tool:'LuluStream Full Catalog Collector',source:location.origin,category:'كوريا الجنوبية',created_at:new Date().toISOString(),stats:{...stats,uniqueEpisodes:list.length,uniqueSeries:Object.keys(grouped).length},series:Object.values(grouped),episodes:list,errors};
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(blob);
 a.href=u;a.download='TopCinema-LuluStream-Full-Catalog.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
 return data;
}
async function run(){
 const frame=document.createElement('iframe');frame.style='position:fixed;left:8px;bottom:8px;width:320px;height:190px;opacity:.03;z-index:2147483646;border:1px solid #16d9c0;background:#000';document.body.appendChild(frame);
 try{
  const catQueue=[location.href],catSeen=new Set();
  while(catQueue.length&&!stopped){
   const u=catQueue.shift();if(catSeen.has(u))continue;catSeen.add(u);
   const raw=await get(u);if(!raw)continue;const d=parse(raw);stats.categoryPages++;
   categoryPages(d,u).forEach(v=>{if(!catSeen.has(v)&&!catQueue.includes(v))catQueue.push(v)});
   episodeLinks(d,u).forEach(addDetail);
   status.textContent='مرحلة التصنيف: '+stats.categoryPages+' صفحة | حلقات أولية: '+detailQueue.length+' | صفحات متبقية: '+catQueue.length;
   await sleep(70);
  }
  status.textContent='اكتمل فهرس التصنيف. جارٍ فحص صفحات المسلسلات والمواسم والحلقات...';
  let cursor=0;
  async function detailWorker(){
   while(!stopped){
    const i=cursor++;if(i>=detailQueue.length)return;
    const u=detailQueue[i],raw=await get(u);if(!raw)continue;
    const d=parse(raw),title=pageTitle(d),info=titleInfo(title,u);
    const seasons=seasonLinks(d,u),eps=episodeLinks(d,u),watch=watchLink(d,u),seriesUrl=seriesLink(d,u,info.series);
    if(seasons.length)stats.seasonPages+=seasons.length;
    seasons.forEach(addDetail);eps.forEach(addDetail);
    const path=decodeURIComponent(new URL(u).pathname);
    if(/الحلقة|episode/i.test(title+' '+path)||watch){
     stats.episodePages++;
     const rec={series:info.series,series_url:seriesUrl,season:info.season,episode:info.episode,title:info.title,detail_url:u,season_urls:seasons,watch_url:watch,embed_url:'',lulu_urls:[],status:watch?'queued_for_lulu':'watch_page_missing'};
     records.set(u,rec);
     if(watch)watchQueue.push({detail_url:u,watch_url:watch});
    }
    stats.detailPages++;
    if(stats.detailPages%10===0){
     status.textContent='تفاصيل: '+stats.detailPages+' | مواسم وروابط حلقات مكتشفة: '+detailQueue.length+' | حلقات: '+records.size+' | صفحات متبقية: '+Math.max(0,detailQueue.length-cursor);
     detail.textContent=info.series+' — '+(info.season?'الموسم '+info.season+'، ':'')+(info.episode?'الحلقة '+info.episode:'');
    }
   }
  }
  await Promise.all([detailWorker(),detailWorker(),detailWorker(),detailWorker()]);
  status.textContent='تم جمع بيانات الحلقات. جارٍ استخراج روابط LuluStream ('+watchQueue.length+' حلقة)...';
  for(let i=0;i<watchQueue.length&&!stopped;i++){
   const task=watchQueue[i],r=records.get(task.detail_url);
   detail.textContent=(r?.series||'')+' — '+(r?.season?'الموسم '+r.season+'، ':'')+(r?.episode?'الحلقة '+r.episode:'')+' ('+(i+1)+'/'+watchQueue.length+')';
   try{stats.watchPages++;await probeLulu(task,frame)}catch(e){stats.errors++;if(r)r.status='error: '+String(e.message||e)}
   if((i+1)%5===0){log.textContent='صفحات التصنيف: '+stats.categoryPages+'\nصفحات التفاصيل: '+stats.detailPages+'\nالمسلسلات: '+new Set([...records.values()].map(x=>x.series)).size+'\nالحلقات: '+records.size+'\nروابط Lulu: '+stats.foundEmbeds+'\nروابط غير مكتملة/مفقودة: '+stats.missingLulu;await sleep(100)}
  }
  const data=exportData();finished=true;
  status.textContent=(stopped?'توقف الفحص وحُفظت النتائج الحالية. ':'اكتمل الفحص. ')+'المسلسلات: '+data.stats.uniqueSeries+' | الحلقات: '+data.stats.uniqueEpisodes+' | روابط Lulu: '+data.stats.foundEmbeds;
  detail.textContent='تم تنزيل TopCinema-LuluStream-Full-Catalog.json';
  panel.querySelector('#lf-stop').textContent='إغلاق';panel.querySelector('#lf-stop').onclick=()=>panel.remove();
 }catch(e){stats.errors++;errors.push({error:String(e.message||e)});status.textContent='حدث خطأ: '+String(e.message||e);try{exportData()}catch{}}
 finally{frame.remove()}
}
run();
})();