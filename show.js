const API='https://jukk-drama-api.jukkdrama.workers.dev/api';
const params=new URLSearchParams(location.search),id=params.get('id'),$=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function values(v){if(Array.isArray(v))return v.map(x=>String(x).trim()).filter(Boolean);return String(v??'').split(/[,،|]/).map(x=>x.trim()).filter(Boolean)}
function sectionHeading(t){return '<div class="tc-section-heading"><span>'+esc(t)+'</span></div>'}
function row(label,value,cls=''){if(value===undefined||value===null||value==='')return '';return '<div class="tc-detail-row '+cls+'"><strong>'+esc(label)+' :</strong><span>'+value+'</span></div>'}
function posterMarkup(src,title){return src?'<img src="'+esc(src)+'" alt="'+esc(title)+'" fetchpriority="high">':'<div class="poster-placeholder">JUKK DRAMA</div>'}
async function run(){
 const root=$('#content');
 try{
  if(!id)throw Error('لم يتم تحديد المسلسل');
  const [sr,er]=await Promise.all([fetch(API+'/shows/'+encodeURIComponent(id)),fetch(API+'/shows/'+encodeURIComponent(id)+'/episodes')]);
  if(!sr.ok||!er.ok)throw Error('API '+sr.status+' / '+er.status);
  const payload=await sr.json(),s=payload.show||payload,ed=await er.json();
  const eps=(Array.isArray(ed)?ed:(ed.episodes||[])).sort((a,b)=>Number(a.episode_number)-Number(b.episode_number));
  const genres=values(s.genres?.length?s.genres:(s.genre||s.categories)),cast=values(s.cast||s.actors);
  const story=s.story||s.synopsis||s.description||'لا تتوفر قصة لهذا المسلسل حالياً.';
  const image=s.backdrop_url||s.cover_url||s.poster_url||s.poster||'';
  const title=s.title||s.name||'المسلسل';
  document.title=title+' | Jukk Drama';
  const country=s.country||s.production_country||s.country_name;
  const type=s.type||s.content_type||s.kind;
  const quality=s.quality||s.video_quality;
  const year=s.year||s.release_year;
  const status=s.status||s.show_status;
  root.className='tc-single-page';
  root.innerHTML=
   '<section class="tc-single-hero"><div class="tc-single-poster">'+posterMarkup(image,title)+'</div></section>'+
   '<h1 class="tc-single-title">مسلسل '+esc(title)+' مترجم</h1>'+
   '<div class="crumb tc-single-crumb"><a href="index.html">الرئيسية</a><i>‹</i><a href="index.html#shows">مسلسلات اسيوية</a><i>‹</i><span>'+esc(title)+'</span></div>'+
   sectionHeading('قصة المسلسل')+
   '<div class="tc-story-box"><p>'+esc(story)+'</p></div>'+
   sectionHeading('تفاصيل المسلسل')+
   '<section class="tc-details">'+
    row('قسم المسلسل',esc(s.category||s.section||'مسلسلات اسيوية'))+
    row('نوع المسلسل',esc(type||genres.join('، ')||'غير محدد'))+
    row('جودة المسلسل',esc(quality||'غير محدد'))+
    row('موعد الصدور',esc(year||'غير محدد'))+
    row('دولة المسلسل',esc(country||'كوريا الجنوبية'))+
    row('الحالة',esc(status||'غير محدد'))+
    row('التصنيف',genres.length?'<span class="tc-genre-list">'+genres.map(g=>'<a href="index.html#genreSections">'+esc(g)+'</a>').join('')+'</span>':'غير محدد','tc-genres-row')+
    row('بطولة',esc(cast.length?cast.join('، '):'غير محدد'),'tc-cast-row')+
   '</section>'+
   '<div class="tc-single-actions"><a class="tc-watch-btn" href="'+(eps.length?'watch.html?show='+encodeURIComponent(id)+'&episode='+encodeURIComponent(eps[0].id):'#episodes')+'">▶ مشاهدة المسلسل</a><a class="tc-episodes-btn" href="#episodes">☷ قائمة الحلقات</a></div>'+
   '<section id="episodes" class="single-episodes"><div class="section-title"><h2>حلقات المسلسل</h2><span>'+eps.length+' حلقة</span></div><div class="ep-list">'+(eps.length?eps.map((e,i)=>'<a class="ep-link '+(i===0?'first-ep':'')+'" href="watch.html?show='+encodeURIComponent(id)+'&episode='+encodeURIComponent(e.id)+'"><span class="ep-number">'+esc(e.episode_number??i+1)+'</span><span>مشاهدة الحلقة '+esc(e.episode_number??i+1)+'</span><b>▶</b></a>').join(''):'<div class="empty">لم تتم إضافة حلقات بعد.</div>')+'</div></section>';
 }catch(e){root.className='empty';root.textContent='تعذر تحميل بيانات المسلسل: '+e.message}
}
run();