const API='https://jukk-drama-api.jukkdrama.workers.dev/api';
const params=new URLSearchParams(location.search),id=params.get('id'),$=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr=v=>Array.isArray(v)?v.map(x=>typeof x==='object'?(x.name||x.title||''):x).map(x=>String(x).trim()).filter(Boolean):String(v??'').split(/[,،|]/).map(x=>x.trim()).filter(Boolean);
const pick=(o,...keys)=>{for(const k of keys)if(o?.[k]!==undefined&&o[k]!==null&&o[k]!=='')return o[k];return ''};
const posterOf=s=>{const key=s?.poster_key;if(/^https?:\/\//i.test(String(key||'')))return key;const v=pick(s,'poster_url','poster','cover_url');return /^https?:\/\//i.test(String(v))?v:''};
const icon=name=>'<i class="fa fa-'+name+'" aria-hidden="true"></i>';
function tax(label,value,ico='folder',extra=''){if(!value)return '';return '<li class="'+extra+'">'+icon(ico)+'<span>'+label+' :</span> '+value+'</li>'}
function seasonNum(e){return Number(pick(e,'season_number','season','season_no'))||1}
function seasonCard(s,season,eps){const first=eps[0],poster=posterOf(s);return '<div class="Small--Box Season"><a href="watch.html?show='+encodeURIComponent(id)+'&episode='+encodeURIComponent(first.id)+'" title="الموسم '+season+'"><div class="epnum"><span>الموسم</span>'+season+'</div><div class="Poster">'+(poster?'<img loading="lazy" src="'+esc(poster)+'" alt="الموسم '+season+'">':'')+'</div><h3 class="title">مسلسل '+esc(s.title||s.name||'')+' الموسم '+season+' مترجم</h3></a></div>'}
async function run(){
 const root=$('#content');
 try{
  if(!id)throw Error('لم يتم تحديد المسلسل');
  const [sr,er]=await Promise.all([fetch(API+'/shows/'+encodeURIComponent(id),{cache:'no-store'}),fetch(API+'/shows/'+encodeURIComponent(id)+'/episodes',{cache:'no-store'})]);
  if(!sr.ok||!er.ok)throw Error('تعذر تحميل بيانات المسلسل ('+sr.status+'/'+er.status+')');
  const pd=await sr.json(),s=pd.show||pd,ed=await er.json();
  const eps=(Array.isArray(ed)?ed:(ed.episodes||[])).sort((a,b)=>seasonNum(a)-seasonNum(b)||Number(a.episode_number)-Number(b.episode_number));
  const genres=arr(pick(s,'genres','genre','categories')),cast=arr(pick(s,'cast','actors','starring'));
  const title=pick(s,'title','name')||'المسلسل',poster=posterOf(s);
  const story=pick(s,'story','synopsis','description')||'لا تتوفر نبذة لهذا المسلسل حالياً.';
  const year=pick(s,'year','release_year'),country=pick(s,'country','production_country','country_name');
  const quality=pick(s,'quality','video_quality'),rawStatus=pick(s,'status','show_status');
  const status=rawStatus==='Completed'?'مكتمل':rawStatus==='Ongoing'?'مستمر':rawStatus;
  const rawCategory=pick(s,'category','section')||'Korean Drama';
  const category=rawCategory==='Korean Drama'?'دراما كورية':rawCategory==='Anime'?'أنمي':rawCategory;
  const grouped=new Map();eps.forEach(e=>{const n=seasonNum(e);if(!grouped.has(n))grouped.set(n,[]);grouped.get(n).push(e)});
  if(!grouped.size)grouped.set(1,[]);
  const seasonEntries=[...grouped.entries()].sort((a,b)=>a[0]-b[0]);
  const seasonMarkup=seasonEntries.map(([n,list])=>list.length?seasonCard(s,n,list):'<div class="Small--Box Season"><div class="epnum"><span>الموسم</span>'+n+'</div><div class="Poster">'+(poster?'<img src="'+esc(poster)+'" alt="">':'')+'</div><h3 class="title">الموسم '+n+'</h3></div>').join('');
  const genreLinks=genres.map(g=>'<a href="#seasons">'+esc(g)+'</a>').join(' ');
  const actorLinks=cast.map(a=>'<a href="#cast">'+esc(a)+'</a>').join(' ');
  root.className='tc-original-single';
  root.innerHTML='<section class="Single--Container"><div class="Content--Wrapper"><div class="MainSingle">'+
   '<div class="left"><div class="image">'+(poster?'<img src="'+esc(poster)+'" alt="'+esc(title)+'" fetchpriority="high">':'<div class="poster-placeholder">JUKK DRAMA</div>')+'</div><div class="UnderPoster"></div></div>'+
   '<div class="MasterSingleMeta"><h1 class="post-title"><a href="#">مسلسل '+esc(title)+' مترجم</a></h1>'+
   '<div class="breadcrumbs"><div class="breadcrumb clearfix"><div id="mpbreadcrumbs"><span><a href="index.html"><span>الرئيسية</span></a></span><i class="fa fa-chevron-left"></i><span><a href="index.html#shows"><span>المسلسلات</span></a></span><i class="fa fa-chevron-left"></i><span><a href="#"><span>مسلسل '+esc(title)+' مترجم</span></a></span></div></div></div>'+
   '<div class="infoAndWatch"><div class="infoB"><div class="TitleBox Small"><h2><i class="fa fa-quote-right"></i>نبذة المسلسل</h2></div><div class="story"><p>'+esc(story)+'</p></div>'+
   '<div class="TitleBox Small"><h2><i class="fa fa-quote-right"></i>تفاصيل المسلسل</h2></div><div class="MediaQueryRight"><ul class="RightTaxContent">'+
   tax('قسم المسلسل',esc(category),'folder')+
   tax('نوع المسلسل',genreLinks||'غير محدد','folder')+
   tax('جودة المسلسل',esc(quality||'غير محدد'),'play')+
   tax('سنة الإنتاج',esc(year||'غير محدد'),'calendar')+
   tax('دولة المسلسل',esc(country||'كوريا الجنوبية'),'flag')+
   tax('الحالة',esc(status||'غير محدد'),'check')+
   tax('بطولة',actorLinks||'غير متوفر في المصدر','user','actor')+
   '</ul></div></div><div class="BTNSDownWatch"><a class="watch" href="'+(eps.length?'watch.html?show='+encodeURIComponent(id)+'&episode='+encodeURIComponent(eps[0].id):'#seasons')+'"><i class="fa fa-play"></i><span>مشاهدة المسلسل</span></a><a class="episodes-action" href="#seasons"><i class="fa fa-list"></i><span>قائمة المواسم</span></a></div></div></div></div></div></section>'+
   '<section class="tabs"><ul><li class="active" data-tab="allseasonss">المواسم [ '+seasonEntries.length+' ]</li><li data-tab="otherser">مسلسلات اخرى</li></ul></section>'+
   '<section class="tabContents"><section class="allseasonss"><ul class="Blocks--List Centered PreWidth">'+(seasonMarkup||'<li class="empty">لم تتم إضافة مواسم بعد.</li>')+'</ul></section><section class="otherser" style="display:none;padding:0 20px"><div class="empty">ستظهر مسلسلات أخرى هنا لاحقاً.</div></section></section>';
  root.querySelectorAll('.tabs li').forEach(tab=>tab.addEventListener('click',()=>{root.querySelectorAll('.tabs li').forEach(x=>x.classList.toggle('active',x===tab));root.querySelectorAll('.tabContents>section').forEach(x=>x.style.display=x.classList.contains(tab.dataset.tab)?'block':'none')}));
  document.title='مسلسل '+title+' مترجم | Jukk Drama';
 }catch(e){root.className='empty';root.textContent='تعذر تحميل بيانات المسلسل: '+e.message}
}
run();