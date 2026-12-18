(()=>{
'use strict';
const ROOT=location.origin,CAT='/nation/كوريا-الجنوبية/';
if(!decodeURIComponent(location.pathname).startsWith(CAT)){alert('افتح تصنيف كوريا الجنوبية أولاً ثم شغّل الأداة.');return}
if(document.getElementById('lulu-recovery-panel')){alert('الأداة تعمل بالفعل.');return}
const sleep=n=>new Promise(r=>setTimeout(r,n)),abs=(u,b)=>{try{return new URL(u,b).href}catch{return''}},internal=u=>{try{return new URL(u).origin===ROOT}catch{return false}};
const isLulu=u=>{try{const h=new URL(u).hostname.toLowerCase().replace(/^www\./,'');return h==='lulustream.com'||h.endsWith('.lulustream.com')}catch{return false}};
const panel=document.createElement('div');panel.id='lulu-recovery-panel';panel.style='position:fixed;z-index:2147483647;top:10px;left:3%;width:94%;max-height:78vh;overflow:auto;background:#111827;color:#fff;border:2px solid #16d9c0;border-radius:12px;padding:14px;font:14px Arial;box-sizing:border-box;box-shadow:0 5px 30px #0009';
panel.innerHTML='<b style="color:#16d9c0">LULUSTREAM ONLY — KOREAN SERIES RECOVERY</b><p id="dr-status">بدء الفحص...</p><button id="dr-stop" style="padding:8px 14px">إيقاف وحفظ النتائج</button>';document.body.appendChild(panel);
const status=panel.querySelector('#dr-status');let stopped=false;panel.querySelector('#dr-stop').onclick=()=>{stopped=true;status.textContent='جارٍ إيقاف الفحص وحفظ ما جُمع...'};
const get=async u=>{try{const r=await fetch(u,{credentials:'same-origin'});return r.ok?await r.text():''}catch{return''}},parse=s=>new DOMParser().parseFromString(s,'text/html'),txt=e=>(e?.textContent||'').replace(/\s+/g,' ').trim(),unique=a=>[...new Set(a.filter(Boolean))];
const luluLinks=(d,page,raw='')=>{
 const out=new Set();
 const normalize=v=>String(v||'').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#0?39;/gi,"'").replace(/&#x2f;/gi,'/').replace(/\\u0026/gi,'&').replace(/\\u003d/gi,'=').replace(/\\u002f/gi,'/').replace(/\\\//g,'/').replace(/\\x3a/gi,':').replace(/\\x2f/gi,'/').replace(/%3A/gi,':').replace(/%2F/gi,'/').trim();
 const save=v=>{if(!v)return;const s=normalize(v);const candidates=[s];try{candidates.push(decodeURIComponent(s))}catch{}for(const candidate of candidates){const re=/(?:https?:)?(?:\\/\\/)?(?:[a-z0-9-]+\\.)*lulustream\\.com(?:\\/[^\\s"'<>\\\\]*)?/ig;for(const m of candidate.matchAll(re)){let u=abs(m[0].replace(/\\\\/g,'/'),page);if(isLulu(u))out.add(u)}let u=abs(candidate,page);if(isLulu(u))out.add(u)}};
 d.querySelectorAll('iframe,embed,video,source,a[href],[src],[data-src],[data-lazy-src],[data-url],[data-embed],[data-embed-url],[data-iframe],[data-link],[data-server],[data-video]').forEach(e=>['src','href','data-src','data-lazy-src','data-url','data-embed','data-embed-url','data-iframe','data-link','data-server','data-video','srcdoc'].forEach(k=>save(e.getAttribute(k))));
 save(raw||d.documentElement?.innerHTML||'');
 d.querySelectorAll('script').forEach(s=>save(s.textContent));
 return [...out];
};
const metadata=(d,url)=>({title:txt(d.querySelector('h1'))||d.querySelector('meta[property="og:title"]')?.content||d.querySelector('meta[name="twitter:title"]')?.content||d.title||'',url,story:d.querySelector('meta[property="og:description"]')?.content||d.querySelector('meta[name="description"]')?.content||txt(d.querySelector('.story,.description,.summary,.plot')),poster:d.querySelector('meta[property="og:image"]')?.content||d.querySelector('.poster img,.film-poster img,.movie-poster img,article img')?.src||''});
function categoryLinks(d,page){let out=[];d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),page);if(!u||!internal(u))return;let p=new URL(u),path=decodeURIComponent(p.pathname);if(path.startsWith(CAT)&&(/\/page\/\d+\/?$/.test(path)||p.searchParams.has('paged')||p.searchParams.has('page')||a.rel==='next'||a.closest('.pagination,.page-numbers,.nav-links')))out.push(u)});return unique(out)}
function workLinks(d,page){let out=new Map(),add=a=>{let u=abs(a.getAttribute('href'),page),t=txt(a)||a.querySelector('img')?.alt||a.title||'';if(!u||!internal(u)||u===page)return;let p=new URL(u),path=decodeURIComponent(p.pathname);if(path.startsWith(CAT)||/\/(watch|page)\/?/i.test(path)||/\/(tag|category|author|genre)\//i.test(path))return;if(/مسلسل|الحلقة|الموسم|series|episode|season/i.test(t+' '+path)||a.closest('article,.post,.movie,.film,.item,.card,.episodes-list,.episodes,.season'))out.set(u,t||path.split('/').filter(Boolean).pop()||u)};
d.querySelectorAll('article a[href],.post a[href],.movie a[href],.film a[href],.item a[href],.card a[href],.episodes a[href],.episodes-list a[href],.season a[href],a[href]').forEach(add);return out}
function watchLinks(d,page){let out=[];d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),page);if(u&&internal(u)&&/watch|مشاهدة|سيرفر|السيرفر/i.test(u+' '+txt(a)))out.push(u)});return unique(out)}
function episodeLinks(d,page){let out=new Map();d.querySelectorAll('a[href]').forEach(a=>{let u=abs(a.getAttribute('href'),page),t=txt(a)||a.title||'';if(u&&internal(u)&&u!==page&&(/الحلقة|episode|ep\.?|S\d{1,2}E\d{1,3}/i.test(t+' '+u)))out.set(u,t||'حلقة')});return out}
function episodeNo(s){let m=String(s).match(/(?:الحلقة|episode|ep\.?|e)\s*[-:#]?\s*(\d{1,4})|S\d{1,2}E(\d{1,3})/i);return m?Number(m[1]||m[2]):null}
function seasonNo(s){let m=String(s).match(/(?:الموسم|season|S)\s*[-:#]?\s*(\d{1,2})/i);return m?Number(m[1]):1}
async function run(){
 const pages=[location.href],seen=new Set(),works=new Map(),series=[];
 while(pages.length&&seen.size<250&&!stopped){let u=pages.shift();if(seen.has(u))continue;seen.add(u);status.textContent='صفحات التصنيف: '+seen.size+' | الأعمال المكتشفة: '+works.size;let raw=await get(u),d=parse(raw);categoryLinks(d,u).forEach(v=>{if(!seen.has(v)&&!pages.includes(v))pages.push(v)});workLinks(d,u).forEach((v,k)=>works.set(k,v));await sleep(90)}
 const entries=[...works.entries()];
 for(let i=0;i<entries.length&&!stopped;i++){
  const [url,label]=entries[i];status.textContent='فحص الأعمال: '+(i+1)+'/'+entries.length+' | روابط LuluStream: '+series.reduce((n,x)=>n+x.lulustream.length+x.episodes.reduce((z,e)=>z+e.lulustream.length,0),0);
  const raw=await get(url),d=parse(raw),info=metadata(d,url),item={title:info.title||label,page_url:url,story:info.story||'',poster:abs(info.poster,url),lulustream:luluLinks(d,url,raw),episodes:[]};
  const ws=watchLinks(d,url);for(const w of ws){if(stopped)break;const wr=await get(w);item.lulustream.push(...luluLinks(parse(wr),w,wr));await sleep(60)}
  item.lulustream=unique(item.lulustream);
  const eps=episodeLinks(d,url);
  for(const [epUrl,epLabel] of eps){if(stopped)break;const eraw=await get(epUrl),ed=parse(eraw),ei=metadata(ed,epUrl),ep={title:cleanName(ei.title)||epLabel,season_number:seasonNo(epLabel+' '+epUrl),episode_number:episodeNo(epLabel+' '+epUrl),page_url:epUrl,lulustream:luluLinks(ed,epUrl,eraw),watch_urls:[]};
   ep.watch_urls=watchLinks(ed,epUrl);for(const w of ep.watch_urls){if(stopped)break;const wr=await get(w);ep.lulustream.push(...luluLinks(parse(wr),w,wr));await sleep(60)}ep.lulustream=unique(ep.lulustream);if(ep.lulustream.length||ep.watch_urls.length)item.episodes.push(ep);
  }
  item.episodes.sort((a,b)=>(a.season_number-b.season_number)||((a.episode_number??9999)-(b.episode_number??9999)));
  if(item.lulustream.length||item.episodes.length)series.push(item);await sleep(90)
 }
 const total=series.reduce((n,x)=>n+x.lulustream.length+x.episodes.reduce((z,e)=>z+e.lulustream.length,0),0);
 const worksWithLinks=series.filter(x=>x.lulustream.length||x.episodes.some(e=>e.lulustream.length)).length;
 const data={source:ROOT,category:'كوريا الجنوبية',provider:'LuluStream',provider_domain:'lulustream.com',created_at:new Date().toISOString(),category_pages_scanned:seen.size,works_discovered:entries.length,works_with_lulustream:worksWithLinks,total_lulustream_links:total,series};
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a'),obj=URL.createObjectURL(blob);a.href=obj;a.download='Korean-Series-LuluStream-Recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(obj),30000);
 status.textContent='انتهى الفحص: صفحات '+seen.size+' | أعمال '+entries.length+' | أعمال بها روابط LuluStream '+worksWithLinks+' | مجموع الروابط '+total+'.';panel.querySelector('#dr-stop').textContent='إغلاق';panel.querySelector('#dr-stop').onclick=()=>panel.remove();
}
run().catch(e=>{status.textContent='خطأ: '+e.message});
})();