(()=>{'use strict';
const ORIGIN=location.origin, CATEGORY='/nation/كوريا-الجنوبية/';
if(!decodeURIComponent(location.pathname).startsWith(CATEGORY)){alert('افتح تصنيف المسلسلات الكورية في TopCinema أولاً.');return}
if(document.getElementById('lulu-only-panel'))return;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)), abs=(u,b)=>{try{return new URL(u,b).href}catch{return''}}, same=u=>{try{return new URL(u).origin===ORIGIN}catch{return false}}, clean=s=>(s||'').replace(/\s+/g,' ').trim();
const panel=document.createElement('div');panel.id='lulu-only-panel';panel.style='position:fixed;z-index:2147483647;inset:8px 2%;max-height:88vh;overflow:auto;background:#101827;color:white;border:2px solid #22d3ee;border-radius:12px;padding:14px;font:14px Arial;box-shadow:0 8px 35px #000b';
panel.innerHTML='<b style="color:#67e8f9;font-size:17px">LuluStream Only — TopCinema</b><div id="ls-status" style="margin:10px 0">بدء الفحص…</div><button id="ls-stop">إيقاف وحفظ</button> <button id="ls-close">إغلاق</button><div id="ls-log" style="white-space:pre-wrap;margin-top:10px;color:#cbd5e1"></div>';
document.body.appendChild(panel);
const status=panel.querySelector('#ls-status'),log=panel.querySelector('#ls-log');let stop=false;const rows=[],seen=new Set();
panel.querySelector('#ls-stop').onclick=()=>{stop=true;status.textContent='جارٍ إيقاف الفحص وحفظ النتائج…'};panel.querySelector('#ls-close').onclick=()=>panel.remove();
const fetchDoc=async u=>{try{const r=await fetch(u,{credentials:'same-origin'});if(!r.ok)return null;return new DOMParser().parseFromString(await r.text(),'text/html')}catch{return null}};
const pageLinks=(d,base)=>[...new Set([...d.querySelectorAll('a[href]')].map(a=>abs(a.getAttribute('href'),base)).filter(u=>same(u)&&u!==base))];
const isEpisode=(a,u)=>/الحلقة|episode|\bep\.?\s*\d|S\d{1,2}E\d{1,3}/i.test(clean(a.textContent)+' '+u);
const isWatch=u=>/\/watch\/?(?:$|[?#])/i.test(new URL(u).pathname+'/');
const titleOf=d=>clean(d.querySelector('h1')?.textContent||d.querySelector('meta[property="og:title"]')?.content||d.title);
const getNumbers=s=>{const e=s.match(/(?:الحلقة|episode|ep\.?|e)\s*[-:#]?\s*(\d{1,3})|S(\d{1,2})E(\d{1,3})/i),m=s.match(/(?:الموسم|season|S)\s*[-:#]?\s*(\d{1,2})/i);return{season:m?Number(m[1]):(e&&e[2]?Number(e[2]):null),episode:e?Number(e[1]||e[3]):null}};
function save(){const data={source:location.origin,provider:'LuluStream',created_at:new Date().toISOString(),count:rows.length,results:rows};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='TopCinema-LuluStream-Only.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),20000)}
async function inspectEpisode(url,seriesTitle){if(stop||seen.has(url))return;seen.add(url);const frame=document.createElement('iframe');frame.style='position:fixed;width:2px;height:2px;left:-10000px;top:-10000px;opacity:0';frame.setAttribute('aria-hidden','true');document.body.appendChild(frame);
try{await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('timeout')),9000);frame.onload=()=>{clearTimeout(t);resolve()};frame.onerror=()=>{clearTimeout(t);reject(Error('frame error'))};frame.src=url});
const doc=frame.contentDocument;if(!doc)throw Error('same-origin access unavailable');
const episodeTitle=titleOf(doc),full=episodeTitle+' '+url,nums=getNumbers(full);
const candidates=[...doc.querySelectorAll('a,button,[role="button"],li,div,span')].filter(el=>clean(el.textContent)==='LuluStream'||/LuluStream/i.test(clean(el.textContent))&&clean(el.textContent).length<40);
const button=candidates.find(el=>el.matches('a,button,[role="button"]'))||candidates[0];
if(!button)throw Error('LuluStream button not found');
const player=()=>[...doc.querySelectorAll('iframe,embed,video')].map(el=>el.getAttribute('src')||el.getAttribute('data-src')||'').find(s=>/lulu/i.test(s))||'';
let before=player();button.click();let lulu='',until=Date.now()+6500;
while(Date.now()<until&&!stop){await sleep(250);lulu=player();if(lulu)break}
if(!lulu)throw Error(before?'LuluStream selection did not change player':'no LuluStream iframe detected');
const row={series:seriesTitle,episode_title:episodeTitle,season:nums.season,episode:nums.episode,episode_page:url,embed_url:abs(lulu,url),provider:'LuluStream',verified_after_selection:true};rows.push(row);log.textContent='آخر نتيجة: '+row.series+' — '+row.episode_title+'\n'+row.embed_url+'\n\n'+log.textContent;
}catch(e){rows.push({series:seriesTitle,episode_page:url,provider:'LuluStream',verified_after_selection:false,status:'not_extracted',reason:String(e.message||e)})}
finally{frame.remove();status.textContent='صفحات الحلقات المفحوصة: '+seen.size+' | روابط Lulu مؤكدة: '+rows.filter(x=>x.verified_after_selection).length+' | غير متاحة: '+rows.filter(x=>!x.verified_after_selection).length}
}
async function run(){const catQueue=[location.href],categories=new Set(),works=new Map(),maxCat=250;
while(catQueue.length&&categories.size<maxCat&&!stop){const u=catQueue.shift();if(categories.has(u))continue;categories.add(u);const d=await fetchDoc(u);if(!d)continue;for(const v of pageLinks(d,u)){const p=new URL(v);if(decodeURIComponent(p.pathname).startsWith(CATEGORY)&&(/page\/\d+|[?&](?:paged|page)=/i.test(v))&&!categories.has(v))catQueue.push(v);else {const a=[...d.querySelectorAll('a[href]')].find(x=>abs(x.getAttribute('href'),u)===v);const card=a?.closest('article,.post,.movie,.film,.item,.card,.series-item,.movie-item,.archive-item');const label=clean(a?.textContent||a?.title||a?.querySelector('img')?.alt||card?.textContent);if(!isWatch(v)&&!decodeURIComponent(p.pathname).startsWith(CATEGORY)&&!/(?:tag|category|author|genre|page)\\//i.test(p.pathname)&&((card&&label.length>2)||/مسلسل|series|season|الموسم/i.test(label)))works.set(v,label)}}
status.textContent='صفحات التصنيف: '+categories.size+' | أعمال مكتشفة: '+works.size+' | جمع الصفحات…';await sleep(35)}
if(!works.size){const d=await fetchDoc(location.href);if(d)for(const a of d.querySelectorAll('a[href]')){const u=abs(a.getAttribute('href'),location.href);if(same(u)&&isEpisode(a,u))works.set(u,'')}}
const episodes=new Map();for(const [workUrl,label] of works){if(stop)break;const d=await fetchDoc(workUrl);if(!d)continue;const anchors=[...d.querySelectorAll('a[href]')];for(const a of anchors){const u=abs(a.getAttribute('href'),workUrl);if(u&&same(u)&&isEpisode(a,u))episodes.set(u,{series:label||titleOf(d)})}status.textContent='أعمال: '+works.size+' | حلقات مكتشفة: '+episodes.size+' | استخراج Lulu…';await sleep(25)}
const list=[...episodes.entries()];for(let i=0;i<list.length&&!stop;i++){status.textContent='فحص الحلقة '+(i+1)+' من '+list.length+' — LuluStream فقط';await inspectEpisode(list[i][0],list[i][1].series);await sleep(150)}
save();status.textContent=(stop?'توقف الفحص. ':'انتهى الفحص. ')+'إجمالي الحلقات: '+seen.size+' | Lulu مؤكدة: '+rows.filter(x=>x.verified_after_selection).length+' | تعذر استخراجها: '+rows.filter(x=>!x.verified_after_selection).length+' — تم تنزيل JSON.'}
run().catch(e=>{status.textContent='حدث خطأ: '+e.message;try{save()}catch{}});
})();