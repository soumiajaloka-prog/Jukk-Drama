const isKoreanShow=s=>{const c=String(s?.category||s?.section||'').toLowerCase(),country=String(s?.country||s?.production_country||s?.country_name||'').toLowerCase();return !/anime|أنمي|foreign|اجنبي|أجنبي|american|japanese|chinese/.test(c)&&(!country||/(korea|كوريا|한국)/i.test(country))};
const API='https://jukk-drama-api.jukkdrama.workers.dev/api',p=new URLSearchParams(location.search),sid=p.get('show'),eid=p.get('episode'),$=s=>document.querySelector(s);
const cleanTitle=v=>String(v||'المسلسل').replace(/^مسلسل\s*/,'').replace(/\s*مترجم$/,'').trim();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function get(path){const key='jd:'+path.replace(/[^a-z0-9]/gi,'_');try{const r=await fetch(API+path,{mode:'cors',credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();try{localStorage.setItem(key,JSON.stringify({time:Date.now(),data:d}))}catch{}return d}catch(e){try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&Date.now()-c.time<900000)return c.data}catch{}throw Error('تعذر الاتصال بالخادم: '+e.message)}}
function episodeUrl(e){
 const fields=[e.embed_url,e.embed_code,e.iframe_code,e.player_url,e.video_url,e.url,e.link];
 let raw=fields.find(v=>typeof v==='string'&&v.trim())||'';
 raw=String(raw).trim();
 const src=raw.match(/<iframe\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/i);
 if(src)raw=src[1].trim();
 raw=raw.replace(/&amp;/gi,'&');
 if(!(raw.startsWith('https://')||raw.startsWith('http://')))return '';
 try{
   const url=new URL(raw),host=url.hostname.toLowerCase();
   if(host==='lulustream.com'||host==='www.lulustream.com'){
     if(!/^\/e\/[a-z0-9]+\/?$/i.test(url.pathname))return '';
     url.hostname='lulustream.com';
     return url.href;
   }
   // Temporary compatibility while episode records are migrated: keep Vidtube's actual embed path.
   if(host==='down.vidtube.one'||host==='www.down.vidtube.one')url.hostname='vidtube.one';
   if(url.hostname.toLowerCase()==='vidtube.one'&&/^\/embed-[a-z0-9]+\.html$/i.test(url.pathname))return url.href;
   return '';
 }catch{return ''}
}
function renderEpisodes(eps,current){const groups=new Map();eps.forEach((e,i)=>{const s=Number(e.season_number||e.season||1);if(!groups.has(s))groups.set(s,[]);groups.get(s).push({...e,_index:i})});$('#seasonGroups').innerHTML=[...groups.entries()].sort((a,b)=>a[0]-b[0]).map(([season,list])=>'<section class="Season--Group"><button class="seasons--toggler" type="button" aria-expanded="true">الموسم '+season+' <i class="fa fa-chevron-down"></i></button><ul class="episodes--list--side">'+list.map(e=>'<li><a class="Episode--SideLink '+(String(e.id)===String(current.id)?'active':'')+'" href="watch.html?show='+encodeURIComponent(sid)+'&episode='+encodeURIComponent(e.id)+'"><span class="Episode--Number">'+esc(e.episode_number)+'</span><span>الحلقة '+esc(e.episode_number)+'</span>'+(String(e.id)===String(current.id)?'<i class="fa fa-play"></i>':'')+'</a></li>').join('')+'</ul></section>').join('');document.querySelectorAll('.seasons--toggler').forEach(b=>b.addEventListener('click',()=>{const ul=b.nextElementSibling,open=ul.hidden;ul.hidden=!open;b.setAttribute('aria-expanded',String(open));b.querySelector('i').className='fa fa-chevron-'+(open?'down':'left')}))}
async function run(){try{if(!sid||!eid)throw Error('رابط الحلقة غير مكتمل');const [sd,ed]=await Promise.all([get('/shows/'+encodeURIComponent(sid)),get('/shows/'+encodeURIComponent(sid)+'/episodes')]);const show=sd.show||sd;if(!isKoreanShow(show)){location.replace('index.html');return}const eps=(Array.isArray(ed)?ed:(ed.episodes||[])).sort((a,b)=>Number(a.season_number||a.season||1)-Number(b.season_number||b.season||1)||Number(a.episode_number)-Number(b.episode_number)),i=eps.findIndex(e=>String(e.id)===String(eid)),ep=eps[i];if(!ep)throw Error('لم يتم العثور على الحلقة المطلوبة');const title=cleanTitle(show.title||show.name),num=ep.episode_number??i+1,src=episodeUrl(ep),provider=ep.provider||(/vidtube/i.test(src)?'Vidtub':/ok\.ru/i.test(src)?'OK.ru':'السيرفر المتاح');document.title=title+' - الحلقة '+num+' | Jukk Drama';$('#watchTitle').textContent='مسلسل '+title+' - الحلقة '+num;$('#watchCrumb').innerHTML='<a href="index.html">الرئيسية</a><i class="fa fa-angle-left"></i><a href="show.html?id='+encodeURIComponent(sid)+'">'+esc(title)+'</a><i class="fa fa-angle-left"></i><span>الحلقة '+esc(num)+'</span>';$('#back').href='show.html?id='+encodeURIComponent(sid);$('#player').innerHTML=src?'<iframe src="'+esc(src)+'" title="'+esc(title)+' الحلقة '+esc(num)+'" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" loading="eager" allowfullscreen referrerpolicy="no-referrer"></iframe>':'<div class="Player--Error">رابط LuluStream غير متوفر لهذه الحلقة بعد.</div>';$('#servers').innerHTML=src?'<li><span class="Server--Name">'+esc(provider)+'</span><span class="Server--Status">متاح</span></li>':'<li class="Server--Status">لا يوجد سيرفر صالح</li>';$('#prev').href=i>0?'watch.html?show='+encodeURIComponent(sid)+'&episode='+encodeURIComponent(eps[i-1].id):'#';$('#next').href=i<eps.length-1?'watch.html?show='+encodeURIComponent(sid)+'&episode='+encodeURIComponent(eps[i+1].id):'#';$('#prev').classList.toggle('disabled',i<=0);$('#next').classList.toggle('disabled',i>=eps.length-1);renderEpisodes(eps,ep)}catch(e){$('#player').innerHTML='<div class="Player--Error"><i class="fa fa-exclamation-triangle"></i><b>تعذر تشغيل الحلقة</b><span>'+esc(e.message)+'</span><button onclick="location.reload()">إعادة المحاولة</button></div>'}}
run();