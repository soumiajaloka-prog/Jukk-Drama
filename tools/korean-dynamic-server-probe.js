(()=>{
'use strict';
const ROOT=location.origin,CAT='/nation/كوريا-الجنوبية/';
if(!decodeURIComponent(location.pathname).startsWith(CAT)){alert('افتح تصنيف كوريا الجنوبية في TopCinema أولاً.');return}
if(document.getElementById('dsp-panel')){alert('الأداة تعمل بالفعل.');return}
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),abs=(u,b)=>{try{return new URL(u,b).href}catch{return''}},same=u=>{try{return new URL(u).origin===ROOT}catch{return false}},uniq=a=>[...new Set(a.filter(Boolean))],clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const panel=document.createElement('div');panel.id='dsp-panel';panel.style='position:fixed;z-index:2147483647;inset:8px 2%;max-height:90vh;overflow:auto;background:#101827;color:#fff;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;box-sizing:border-box;box-shadow:0 8px 40px #000b';
panel.innerHTML='<b style="color:#16d9c0;font-size:17px">AUTO SERVER PROBE — DOOD / LULU</b><p id="dsp-status">تهيئة...</p><p id="dsp-detail" style="color:#cbd5e1"></p><button id="dsp-stop" style="padding:9px 16px">إيقاف وحفظ النتائج</button><button id="dsp-close" style="padding:9px 16px;margin-inline-start:8px">إخفاء اللوحة</button><pre id="dsp-log" style="white-space:pre-wrap;color:#9ca3af"></pre>';
document.body.appendChild(panel);
const status=panel.querySelector('#dsp-status'),detail=panel.querySelector('#dsp-detail'),log=panel.querySelector('#dsp-log');let stopped=false;
panel.querySelector('#dsp-stop').onclick=()=>{stopped=true;status.textContent='جارٍ الإيقاف وحفظ النتائج الحالية...'};
panel.querySelector('#dsp-close').onclick=()=>panel.remove();
const stats={categoryPages:0,seriesPages:0,episodePages:0,watchPages:0,serverClicks:0,errors:0},seen=new Set(),results=[];
const get=async u=>{try{let r=await fetch(u,{credentials:'same-origin'});if(!r.ok)throw Error('HTTP '+r.status);return await r.text()}catch(e){stats.errors++;return''}};
const parse=s=>new DOMParser().parseFromString(s,'text/html');
const categoryNext=(d,b)=>uniq([...d.querySelectorAll('a[href]')].map(a=>abs(a.getAttribute('href'),b)).filter(u=>same(u)&&decodeURIComponent(new URL(u).pathname).startsWith(CAT)&&(/\/page\/\d+\/?$/i.test(new URL(u).pathname)||new URL(u).searchParams.has('paged')||new URL(u).searchParams.has('page')||/next/i.test(aText(d,u)))).slice(0,20));
function aText(d,u){let a=[...d.querySelectorAll('a[href]')].find(x=>abs(x.getAttribute('href'),d.baseURI)===u);return clean(a?.textContent)}
function findSeries(d,b){let m=new Map();d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),b),t=clean(a.textContent||a.title||a.querySelector('img')?.alt);if(!u||!same(u)||u===b)return;let p=decodeURIComponent(new URL(u).pathname);if(p.startsWith(CAT)||/\/(watch|page|tag|category|author|genre)\//i.test(p))return;if(a.closest('article,.post,.movie,.film,.item,.card')||/مسلسل|series|season|الموسم/i.test(t+' '+p))m.set(u,t||p.split('/').filter(Boolean).pop())});return m}
function findEpisodes(d,b){let m=new Map();d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),b),t=clean(a.textContent||a.title||a.getAttribute('aria-label')),ctx=clean(a.parentElement?.textContent);if(u&&same(u)&&u!==b&&(/الحلقة|episode|\bep\.?\s*\d|S\d{1,2}E\d{1,3}/i.test(t+' '+u+' '+ctx))&&!/\/watch\//i.test(u))m.set(u,t||'Episode')});return m}
function findWatch(d,b){return uniq([...d.querySelectorAll('a[href]')].map(a=>abs(a.getAttribute('href'),b)).filter(u=>u&&same(u)&&/watch|مشاهدة|سيرفر|السيرفر/i.test(u+' '+clean([...d.querySelectorAll('a[href]')].find(a=>abs(a.getAttribute('href'),b)===u)?.textContent))))}
function provider(u){return /dood|d000d/i.test(u)?'Dood':/lulu(stream)?/i.test(u)?'Lulu':''}
function collectDoc(doc,base,out){
 const save=v=>{if(!v)return;let s=String(v).replace(/&amp;/gi,'&').replace(/\\\//g,'/').replace(/\\u002f/gi,'/').replace(/\\u003a/gi,':').replace(/\\u0026/gi,'&');let re=/(?:https?:)?\/\/[^\s"'<>\\]+/ig;for(let m of s.matchAll(re)){let u=abs(m[0],base),p=provider(u);if(p)out[p].add(u)}let u=abs(s,base),p=provider(u);if(p)out[p].add(u)};
 try{save(doc.documentElement.outerHTML);doc.querySelectorAll('iframe,embed,video,source,a[href],[src],[data-src],[data-url],[data-embed],[data-server],[data-link],[data-player],script').forEach(e=>{['src','href','data-src','data-url','data-embed','data-server','data-link','data-player','srcdoc'].forEach(k=>save(e.getAttribute(k)));if(e.tagName==='SCRIPT')save(e.textContent)});doc.defaultView?.performance?.getEntriesByType('resource').forEach(e=>save(e.name))}catch{}
}
const clickTargets=doc=>[...doc.querySelectorAll('button,a,[role="button"],[onclick],[data-server],[data-embed],[data-src]')].filter(e=>/dood|d000d|lulu/i.test(clean(e.innerText||e.textContent)+' '+[...e.attributes].map(a=>a.value).join(' ')));
async function probeWatch(url,meta,frame){
 const out={Dood:new Set(),Lulu:new Set()},record={...meta,watch_url:url,providers:{Dood:[],Lulu:[]},clicked:[],status:'checked'};
 frame.src=url;await new Promise(resolve=>{let done=false;const finish=()=>{if(done)return;done=true;resolve()};frame.onload=()=>setTimeout(finish,900);setTimeout(finish,7000)});
 let doc;try{doc=frame.contentDocument;if(!doc)throw Error('cross-origin')}catch{record.status='cannot_read_watch_page';return record}
 collectDoc(doc,url,out);
 const targets=clickTargets(doc);
 const chosen={Dood:targets.filter(e=>/dood|d000d/i.test(clean(e.innerText||e.textContent)+' '+[...e.attributes].map(a=>a.value).join(' '))),Lulu:targets.filter(e=>/lulu/i.test(clean(e.innerText||e.textContent)+' '+[...e.attributes].map(a=>a.value).join(' ')))};
 for(const name of ['Dood','Lulu']){
  for(const el of chosen[name].slice(0,4)){
   if(stopped)break;
   try{record.clicked.push(name+': '+clean(el.innerText||el.textContent).slice(0,80));stats.serverClicks++;el.click();await sleep(1800);doc=frame.contentDocument;if(doc)collectDoc(doc,url,out)}catch(e){stats.errors++}
  }
 }
 record.providers.Dood=[...out.Dood];record.providers.Lulu=[...out.Lulu];
 if(!record.providers.Dood.length&&!record.providers.Lulu.length)record.status=chosen.Dood.length||chosen.Lulu.length?'clicked_no_link_captured':'server_buttons_not_found';
 return record;
}
function download(){
 const data={tool:'Automatic Dood-Lulu Server Probe',source:ROOT,category:'كوريا الجنوبية',created_at:new Date().toISOString(),stats:{...stats,watchPages:results.length,uniqueDood:uniq(results.flatMap(r=>r.providers.Dood)).length,uniqueLulu:uniq(results.flatMap(r=>r.providers.Lulu)).length},results};
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='TopCinema-Dood-Lulu-Auto-Probe.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);return data;
}
async function run(){
 const frame=document.createElement('iframe');frame.id='dsp-frame';frame.style='position:fixed;left:8px;bottom:8px;width:320px;height:190px;opacity:.03;z-index:2147483646;border:1px solid #16d9c0;background:#000';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');document.body.appendChild(frame);
 const catQueue=[location.href],catSeen=new Set(),works=new Map();
 while(catQueue.length&&stats.categoryPages<5&&!stopped){let u=catQueue.shift();if(catSeen.has(u))continue;catSeen.add(u);let raw=await get(u);if(!raw)continue;let d=parse(raw);stats.categoryPages++;categoryNext(d,u).forEach(v=>{if(!catSeen.has(v)&&!catQueue.includes(v))catQueue.push(v)});findSeries(d,u).forEach((v,k)=>works.set(k,v));status.textContent='صفحات التصنيف: '+stats.categoryPages+' | أعمال مكتشفة: '+works.size;await sleep(100)}
 const queue=[];
 for(const [seriesUrl,label] of works){if(stopped)break;let raw=await get(seriesUrl);if(!raw)continue;stats.seriesPages++;let d=parse(raw);const eps=findEpisodes(d,seriesUrl);for(const [epUrl,epLabel] of eps){if(stopped)break;let eraw=await get(epUrl);if(!eraw)continue;stats.episodePages++;let ed=parse(eraw),watch=findWatch(ed,epUrl);const meta={series:label,series_url:seriesUrl,episode:epLabel,episode_url:epUrl};if(watch.length)watch.forEach(w=>queue.push({...meta,watch_url:w}));else if(/watch|مشاهدة/i.test(epUrl))queue.push({...meta,watch_url:epUrl});await sleep(60);if(queue.length>=10)break}if(queue.length>=10)break}
 const batch=queue.slice(0,10);
 for(let i=0;i<batch.length&&!stopped;i++){status.textContent='اختبار صفحة مشاهدة '+(i+1)+'/'+batch.length;detail.textContent=batch[i].series+' — '+batch[i].episode;try{results.push(await probeWatch(batch[i].watch_url,batch[i],frame))}catch(e){stats.errors++;results.push({...batch[i],providers:{Dood:[],Lulu:[]},status:'error: '+e.message})}const total=results.reduce((n,r)=>n+r.providers.Dood.length+r.providers.Lulu.length,0);log.textContent='صفحات المشاهدة المختبرة: '+results.length+'\nنقرات السيرفرات: '+stats.serverClicks+'\nروابط Dood/Lulu المكتشفة: '+total+'\nأخطاء: '+stats.errors;await sleep(250)}
 frame.remove();const data=download();status.textContent='انتهى الاختبار الأولي. صفحات المشاهدة: '+data.stats.watchPages+' | Dood: '+data.stats.uniqueDood+' | Lulu: '+data.stats.uniqueLulu+'. تم تنزيل ملف النتائج.';detail.textContent='إذا كانت النتائج صفرًا، فسيظهر سبب ذلك لكل صفحة داخل JSON.';panel.querySelector('#dsp-stop').textContent='إغلاق';panel.querySelector('#dsp-stop').onclick=()=>panel.remove();
}
run().catch(e=>{stats.errors++;status.textContent='توقف بسبب خطأ: '+e.message;try{download()}catch{}});
})();