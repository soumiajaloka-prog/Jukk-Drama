const API='https://jukk-drama-api.jukkdrama.workers.dev/api';
const $=s=>document.querySelector(s);
$('#searchToggle').onclick=()=>$('#searchBox').classList.toggle('show');
async function get(path){let r;try{r=await fetch(API+path,{cache:'no-store'})}catch(e){throw Error('تعذر الوصول إلى API: '+e.message)}if(!r.ok)throw Error('استجابة API غير ناجحة: '+r.status);return r.json()}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const posterOf=s=>{const key=s?.poster_key;if(/^https?:\/\//i.test(String(key||'')))return key;const v=s?.poster_url||s?.poster||s?.cover_url||'';return /^https?:\/\//i.test(String(v))?v:''};
function categories(s){return String(s.genre||'').split(/[,،]/).map(x=>x.trim()).filter(Boolean)}
function statusLabel(v){return v==='Completed'?'مكتمل':v==='Ongoing'?'مستمر':v||'مترجم'}
function showCard(s){const poster=posterOf(s);return '<article class="show-card" onclick="location.href=\'show.html?id='+encodeURIComponent(s.id)+'\'"><div class="poster">'+(poster?'<img loading="lazy" src="'+esc(poster)+'" alt="'+esc(s.title)+'">':'<div class="fallback">JD</div>')+'<span class="status">'+esc(statusLabel(s.status))+'</span></div><div class="show-name">'+esc(s.title)+'</div><div class="show-meta">'+esc(s.year||'')+' '+(s.genre?'• '+esc(s.genre):'')+'</div></article>'}
async function load(){
 const grid=$('#showsGrid'),sections=$('#genreSections');
 try{
  const data=await get('/shows'),shows=Array.isArray(data)?data:(data.shows||[]);
  grid.innerHTML=shows.length?shows.map(showCard).join(''):'<div class="empty">لا توجد مسلسلات منشورة حالياً.</div>';
  const all=[...new Set(shows.flatMap(categories))];
  sections.innerHTML=all.map(g=>{const items=shows.filter(s=>categories(s).includes(g));return '<section class="genre-section"><div class="section-title"><h2>'+esc(g)+'</h2><a href="#shows">عرض المزيد ‹</a></div><div class="cards">'+items.map(showCard).join('')+'</div></section>'}).join('');
  const episodeSets=await Promise.all(shows.map(async s=>{try{const d=await get('/shows/'+encodeURIComponent(s.id)+'/episodes');return (Array.isArray(d)?d:(d.episodes||[])).map(e=>({...e,show:s}))}catch{return []}}));
  const latest=episodeSets.map(list=>list.sort((a,b)=>Number(a.season_number||1)-Number(b.season_number||1)||Number(a.episode_number)-Number(b.episode_number)).at(-1)).filter(Boolean);
  latest.sort((a,b)=>(b.created_at||'').localeCompare(a.created_at||'')||Number(b.episode_number)-Number(a.episode_number));
  $('#latestEpisodes').innerHTML=latest.slice(0,9).map(e=>'<a class="episode" href="watch.html?show='+encodeURIComponent(e.show.id)+'&episode='+encodeURIComponent(e.id)+'"><img src="'+esc(posterOf(e.show))+'" alt=""><span><b>'+esc(e.show.title)+'</b><small>الموسم '+esc(e.season_number||1)+' - الحلقة '+esc(e.episode_number)+'</small></span></a>').join('')||'<div class="empty">ستظهر الحلقات هنا بعد إضافتها.</div>';
 }catch(e){grid.innerHTML='<div class="empty">تعذر تحميل المسلسلات: '+esc(e.message)+'<br>أعد تحميل الصفحة بعد قليل.</div>';sections.innerHTML=''}
}
$('#searchBtn').onclick=()=>{const q=$('#searchInput').value.trim().toLowerCase();document.querySelectorAll('.show-card').forEach(c=>c.hidden=!c.innerText.toLowerCase().includes(q))};
load();