const API='https://jukk-drama-api.jukkdrama.workers.dev/api',p=new URLSearchParams(location.search),sid=p.get('show'),eid=p.get('episode'),$=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function run(){
 try{
  if(!sid||!eid)throw Error('رابط الحلقة غير مكتمل');
  const [sr,er]=await Promise.all([fetch(API+'/shows/'+encodeURIComponent(sid),{cache:'no-store'}),fetch(API+'/shows/'+encodeURIComponent(sid)+'/episodes',{cache:'no-store'})]);
  if(!sr.ok||!er.ok)throw Error('تعذر الاتصال بالخادم');
  const sd=await sr.json(),show=sd.show||sd,ed=await er.json();
  const eps=(Array.isArray(ed)?ed:(ed.episodes||[])).sort((a,b)=>Number(a.season_number||a.season||1)-Number(b.season_number||b.season||1)||Number(a.episode_number)-Number(b.episode_number));
  const i=eps.findIndex(e=>String(e.id)===String(eid)),ep=eps[i];
  if(!ep)throw Error('الحلقة غير موجودة');
  const num=ep.episode_number??i+1,title=show.title||show.name||'المسلسل',url=ep.embed_url||ep.video_url||ep.ok_url||'';
  const vid=(url.match(/ok\.ru\/video(?:embed)?\/(\d+)/)||url.match(/[?&]v=(\d+)/)||[])[1];
  const embed=vid?'https://ok.ru/videoembed/'+vid:url;
  const provider=ep.provider||(/vidtube/i.test(url)?'Vidtub':/ok\.ru/i.test(url)?'OK.ru':'السيرفر المتاح');
  document.title=title+' - الحلقة '+num+' | Jukk Drama';
  $('#watchTitle').textContent='مسلسل '+title+' - الحلقة '+num;
  $('#watchCrumb').innerHTML='<a href="index.html">الرئيسية</a><i>‹</i><a href="show.html?id='+encodeURIComponent(sid)+'">'+esc(title)+'</a><i>‹</i><span>الحلقة '+esc(num)+'</span>';
  $('#back').href='show.html?id='+encodeURIComponent(sid);
  $('#showLink').href='show.html?id='+encodeURIComponent(sid);
  $('#player').innerHTML=embed?'<iframe src="'+esc(embed)+'" title="'+esc(title)+' الحلقة '+esc(num)+'" sandbox="allow-scripts allow-same-origin allow-presentation" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="no-referrer"></iframe>':'<div class="player-empty">رابط المشاهدة غير متوفر لهذه الحلقة.</div>';
  $('#servers').innerHTML=embed?'<li class="server--item active"><span>'+esc(provider)+'</span><small>متاح</small></li>':'<li class="server--item"><span>لا يوجد سيرفر متاح</span></li>';
  $('#prev').href=i>0?'watch.html?show='+encodeURIComponent(sid)+'&episode='+encodeURIComponent(eps[i-1].id):'#';
  $('#next').href=i<eps.length-1?'watch.html?show='+encodeURIComponent(sid)+'&episode='+encodeURIComponent(eps[i+1].id):'#';
  $('#prev').classList.toggle('disabled',i<=0);$('#next').classList.toggle('disabled',i>=eps.length-1);
  $('#episodes').innerHTML=eps.map((e,n)=>'<li><a class="'+(String(e.id)===String(eid)?'active':'')+'" href="watch.html?show='+encodeURIComponent(sid)+'&episode='+encodeURIComponent(e.id)+'">الموسم '+esc(e.season_number||1)+' - الحلقة '+esc(e.episode_number??n+1)+' <em>'+esc(e.episode_number??n+1)+'</em></a></li>').join('');
  $('#seasonToggle').addEventListener('click',e=>{if(e.target.closest('a'))return;$('#episodes').style.display=$('#episodes').style.display==='block'?'none':'block'});
 }catch(e){$('#player').innerHTML='<div class="player-empty">'+esc(e.message||'تعذر تحميل الحلقة أو رابط المشاهدة.')+'</div>'}
}
run();