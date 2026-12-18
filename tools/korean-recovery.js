(()=>{
'use strict';
const ROOT=location.origin, CAT='/nation/كوريا-الجنوبية/';
if(!decodeURIComponent(location.pathname).startsWith(CAT)){alert('افتح تصنيف كوريا الجنوبية أولاً ثم شغّل الإشارة.');return;}
if(document.getElementById('krx-panel')){alert('أداة الاستخراج تعمل بالفعل.');return;}
const sleep=n=>new Promise(r=>setTimeout(r,n));
const abs=(u,b)=>{try{return new URL(u,b).href}catch{return ''}};
const internal=u=>{try{return new URL(u).origin===ROOT}catch{return false}};
const provider=u=>{try{let h=new URL(u).hostname.toLowerCase();if(/vidtub|vidtube/.test(h))return 'vidtub';if(/dood|d000d/.test(h))return 'dood'}catch{}return ''};
const panel=document.createElement('div');
panel.id='krx-panel';
panel.style='position:fixed;z-index:2147483647;top:10px;left:3%;width:94%;max-height:78vh;overflow:auto;background:#111827;color:#fff;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;box-sizing:border-box;box-shadow:0 5px 30px #0009';
panel.innerHTML='<b style="color:#16d9c0">KOREAN SERIES DATA RECOVERY</b><p id="krx-status">بدء الفحص...</p><button id="krx-stop" style="padding:8px 14px">إيقاف وحفظ النتائج</button>';
document.body.appendChild(panel);
const status=panel.querySelector('#krx-status');
let stopped=false;
panel.querySelector('#krx-stop').onclick=()=>{stopped=true;status.textContent+=' — جارٍ الإيقاف والحفظ';};
const get=async u=>{try{let r=await fetch(u,{credentials:'same-origin'});return r.ok?await r.text():''}catch{return ''}};
const parse=s=>new DOMParser().parseFromString(s,'text/html');
const text=e=>(e?.textContent||'').replace(/\s+/g,' ').trim();
const unique=a=>[...new Set(a.filter(Boolean))];
const meta=(d,...keys)=>{for(const k of keys){let e=d.querySelector('meta[property="'+k+'"],meta[name="'+k+'"]');if(e?.content?.trim())return e.content.trim()}return ''};
const walkJson=x=>Array.isArray(x)?x.flatMap(walkJson):x&&typeof x==='object'?[x,...Object.values(x).flatMap(walkJson)]:[];
const jsonData=d=>{let all=[];d.querySelectorAll('script[type="application/ld+json"]').forEach(s=>{try{all.push(...walkJson(JSON.parse(s.textContent)))}catch{}});return all};
const pick=(o,...keys)=>{for(let k of keys){let v=o?.[k];if(v!=null&&v!=='')return v}return ''};
const names=v=>Array.isArray(v)?v.map(x=>typeof x==='string'?x:pick(x,'name')).filter(Boolean):v&&typeof v==='object'?[pick(v,'name')].filter(Boolean):v?[String(v)]:[];
function metadata(d,url,kind){
 const ld=jsonData(d),obj=ld.find(x=>/TVSeries|TVEpisode|Movie|CreativeWork/i.test(String(x['@type']||'')))||{};
 const title=pick(obj,'name','headline')||meta(d,'og:title','twitter:title')||text(d.querySelector('h1'))||d.title||'';
 const image=pick(obj,'image')||meta(d,'og:image','twitter:image')||d.querySelector('.poster img,.poster a img,.film-poster img,.movie-poster img,.cover img,article img')?.getAttribute('data-src')||d.querySelector('.poster img,.film-poster img,.movie-poster img,.cover img,article img')?.src||'';
 const desc=pick(obj,'description')||meta(d,'og:description','description')||text(d.querySelector('.story,.description,.summary,.plot,.content p'));
 let genre=names(pick(obj,'genre'));if(!genre.length)genre=[...d.querySelectorAll('a[rel="tag"],.genre a,.genres a,.category a')].map(text).filter(Boolean);
 let actors=names(pick(obj,'actor'));if(!actors.length)actors=[...d.querySelectorAll('.cast a,.actors a,.star a,.starring a')].map(text).filter(Boolean);
 let directors=names(pick(obj,'director'));if(!directors.length)directors=[...d.querySelectorAll('.director a,.directors a')].map(text).filter(Boolean);
 let date=pick(obj,'datePublished','dateCreated','startDate')||meta(d,'article:published_time');
 let year=(String(date).match(/\b(19|20)\d{2}\b/)||String(text(d.querySelector('.year,.release-year,.date'))).match(/\b(19|20)\d{2}\b/)||[])[0]||'';
 let country=names(pick(obj,'countryOfOrigin','country'));
 let duration=pick(obj,'duration')||text(d.querySelector('.runtime,.duration'));
 let rating=pick(obj,'aggregateRating');
 return {title,url,story:desc,year,release_date:date,genres:unique(genre),country:unique(country),cast:unique(actors),director:unique(directors),duration:duration||'',poster:abs(typeof image==='object'?pick(image,'url'):image,url),backdrop:meta(d,'og:image'),rating:rating||null};
}
function categoryLinks(d,page){
 let out=[];
 d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),page);if(!u||!internal(u))return;
 let p;try{p=new URL(u)}catch{return}
 let path=decodeURIComponent(p.pathname);
 if(path.startsWith(CAT)&&(/\/page\/\d+\/?$/.test(path)||p.searchParams.has('paged')||p.searchParams.has('page')||a.rel==='next'||a.closest('.pagination,.page-numbers,.nav-links')))out.push(u);
 });
 return unique(out);
}
function workLinks(d,page){
 let out=new Map(),add=a=>{let u=abs(a.getAttribute('href'),page),t=text(a)||a.querySelector('img')?.alt||a.title||'';if(!u||!internal(u)||u===page)return;let p=new URL(u),path=decodeURIComponent(p.pathname);
 if(path.startsWith(CAT)||/\/(watch|page)\/?/i.test(path)||/\/(tag|category|author|genre)\//i.test(path))return;
 if(/مسلسل|الحلقة|الموسم|series|episode|season/i.test(t+' '+path)||a.closest('article,.post,.movie,.film,.item,.card,.episodes-list,.episodes,.season'))out.set(u,t||path.split('/').filter(Boolean).pop()||u);
 };
 d.querySelectorAll('article a[href],.post a[href],.movie a[href],.film a[href],.item a[href],.card a[href],.episodes a[href],.episodes-list a[href],.season a[href],a[href]').forEach(add);
 return out;
}
function watchLinks(d,page){
 let out=[];d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),page);if(u&&internal(u)&&/watch|مشاهدة|سيرفر|السيرفر/i.test(u+' '+text(a)))out.push(u)});return unique(out);
}
function embeds(d,page){
 let out={vidtub:[],dood:[]};
 const save=v=>{let u=abs(v,page),p=provider(u);if(p&&!out[p].includes(u))out[p].push(u)};
 d.querySelectorAll('iframe,embed,video,source').forEach(e=>['src','data-src','data-lazy-src','data-url','data-embed'].forEach(k=>{let v=e.getAttribute(k);if(v)save(v)}));
 d.querySelectorAll('a[href]').forEach(a=>save(a.getAttribute('href')));
 return out;
}
function merge(a,b){for(let k of ['vidtub','dood'])a[k]=unique([...a[k],...b[k]])}
function episodeNo(s){let m=String(s).match(/(?:الحلقة|episode|ep\.?|e)\s*[-:#]?\s*(\d{1,4})|S\d{1,2}E(\d{1,2})/i);return m?Number(m[1]||m[2]):null}
function seasonNo(s){let m=String(s).match(/(?:الموسم|season|S)\s*[-:#]?\s*(\d{1,2})/i);return m?Number(m[1]):1}
async function run(){
 const pages=[location.href],seen=new Set(),works=new Map(),results=[];
 while(pages.length&&seen.size<200&&!stopped){
  let u=pages.shift();if(seen.has(u))continue;seen.add(u);
  status.textContent='صفحات التصنيف: '+seen.size+' | المسلسلات المكتشفة: '+works.size;
  let d=parse(await get(u));categoryLinks(d,u).forEach(v=>{if(!seen.has(v)&&!pages.includes(v))pages.push(v)});
  workLinks(d,u).forEach((v,k)=>works.set(k,v));await sleep(100);
 }
 const entries=[...works.entries()];
 for(let i=0;i<entries.length&&!stopped;i++){
  let [url,listed]=entries[i];status.textContent='فحص المسلسلات: '+(i+1)+' / '+entries.length+' | النتائج: '+results.length;
  let d=parse(await get(url)),info=metadata(d,url,'series'),series={...info,title:info.title||listed,seasons:[],episodes:[],page_embeds:{vidtub:[],dood:[]}};
  merge(series.page_embeds,embeds(d,url));
  let eps=new Map();
  d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),url),t=text(a);if(u&&internal(u)&&u!==url&&(/الحلقة|episode|ep\.?|S\d{1,2}E\d{1,3}/i.test(t+' '+u)))eps.set(u,t||'Episode')});
  for(let w of watchLinks(d,url)){let wd=parse(await get(w));merge(series.page_embeds,embeds(wd,w));await sleep(70)}
  for(let [epUrl,epTitle] of eps){
   if(stopped)break;let ed=parse(await get(epUrl)),ei=metadata(ed,epUrl,'episode'),ep={title:ei.title||epTitle,season_number:seasonNo(epTitle+' '+epUrl),episode_number:episodeNo(epTitle+' '+epUrl),release_date:ei.release_date||'',page_url:epUrl,watch_urls:[],embeds:{vidtub:[],dood:[]}};
   merge(ep.embeds,embeds(ed,epUrl));let ws=watchLinks(ed,epUrl);ep.watch_urls=ws;
   for(let w of ws){if(stopped)break;let wd=parse(await get(w));merge(ep.embeds,embeds(wd,w));await sleep(70)}
   if(ep.watch_urls.length||ep.embeds.vidtub.length||ep.embeds.dood.length)series.episodes.push(ep);
  }
  const seasonMap=new Map();for(const ep of series.episodes){const n=ep.season_number||1;if(!seasonMap.has(n))seasonMap.set(n,[]);seasonMap.get(n).push(ep)}series.seasons=[...seasonMap.entries()].sort((a,b)=>a[0]-b[0]).map(([season,episodes])=>({season,episodes}));
  if(series.episodes.length||series.page_embeds.vidtub.length||series.page_embeds.dood.length||series.story||series.poster)results.push(series);
  await sleep(100);
 }
 const data={source:ROOT,category:'Korean Series',created:new Date().toISOString(),category_pages_scanned:seen.size,works_discovered:entries.length,works_with_data:results.length,providers:['Vidtub','Dood'],series:results};
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a'),obj=URL.createObjectURL(blob);
 a.href=obj;a.download='Korean-Series-Full-Recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(obj),30000);
 status.textContent='اكتمل الفحص. صفحات التصنيف: '+seen.size+' | المسلسلات المكتشفة: '+entries.length+' | المسلسلات المحفوظة: '+results.length+' | تم تنزيل JSON.';
 panel.querySelector('#krx-stop').textContent='إغلاق';panel.querySelector('#krx-stop').onclick=()=>panel.remove();
}
run().catch(e=>{status.textContent='حدث خطأ: '+e.message;});
})();