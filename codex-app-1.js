var activeEra=null,activeFac=null,activeBook=null,activeQuery='';
var lastFocus=null;
var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function bookMatch(books){
  if(!activeBook)return true;
  const list=books||[];
  if(activeBook==='BOOK I')return list.indexOf('BOOK I')!==-1||list.indexOf('ALL BOOKS')!==-1;
  if(activeBook==='BOOK II')return list.indexOf('BOOK II')!==-1||list.indexOf('ALL BOOKS')!==-1;
  return true;
}
function queryMatch(card){
  if(!activeQuery)return true;
  return (card.dataset.search||'').indexOf(activeQuery)!==-1;
}
function applyFilters(){
  document.querySelectorAll('.era-section').forEach(sec=>{
    const eraMatch=!activeEra||sec.dataset.era===activeEra;
    let any=false;
    sec.querySelectorAll('.char-card').forEach(card=>{
      const books=(card.dataset.books||'').split('|');
      const show=eraMatch&&(!activeFac||card.dataset.faction===activeFac)&&bookMatch(books)&&queryMatch(card);
      card.classList.toggle('hidden',!show);
      card.hidden=!show;
      if(show)any=true;
    });
    const hide=!any||!eraMatch;
    sec.classList.toggle('hidden',hide);
    sec.hidden=hide;
  });
  const empty=document.getElementById('empty-state');
  const anyVis=[...document.querySelectorAll('.era-section')].some(s=>!s.hidden);
  if(empty)empty.hidden=anyVis;
}
function paintFilter(buttons,activeBtn,on){
  buttons.forEach(b=>{
    b.classList.remove('af');
    b.setAttribute('aria-pressed','false');
    b.style.background='';
    b.style.borderColor='';
  });
  if(on&&activeBtn){
    activeBtn.classList.add('af');
    activeBtn.setAttribute('aria-pressed','true');
    activeBtn.style.background='rgba(228,197,110,.16)';
    activeBtn.style.borderColor='var(--gold)';
  }
}
function setEraFilter(id,btn){
  activeEra=activeEra===id?null:id;
  paintFilter(document.querySelectorAll('.filter-btn[data-ftype="era"]'),btn,!!activeEra);
  applyFilters();
}
function setFacFilter(id,btn){
  activeFac=activeFac===id?null:id;
  paintFilter(document.querySelectorAll('.filter-btn[data-ftype="fac"]'),btn,!!activeFac);
  applyFilters();
}
function setBookFilter(id,btn){
  activeBook=activeBook===id?null:id;
  paintFilter(document.querySelectorAll('.filter-btn[data-ftype="book"]'),btn,!!activeBook);
  applyFilters();
}
function setSearch(value){
  activeQuery=String(value||'').trim().toLowerCase();
  applyFilters();
}
function clearFilters(){
  activeEra=null;activeFac=null;activeBook=null;activeQuery='';
  paintFilter(document.querySelectorAll('.filter-btn'),null,false);
  const search=document.getElementById('codex-search');
  if(search)search.value='';
  applyFilters();
}

function closeModal(){
  const mbg=document.getElementById('mbg');
  mbg.classList.remove('open');
  mbg.hidden=true;
  document.body.style.overflow='';
  if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus();
  lastFocus=null;
}
function openModal(id){
  const ch=C.find(x=>x.id===id);if(!ch)return;
  const mbg=document.getElementById('mbg');
  if(!mbg.classList.contains('open'))lastFocus=document.activeElement;
  const fv=f(ch.faction);
  const bg=ch.faction==='eternal'?'#1e1a0a,#0f0d06':ch.faction==='fallen'?'#16121e,#0f0c17':ch.faction==='adversary'?'#160c0c,#0f0808':'#1c1710,#120f0a';
  const modal=document.getElementById('modal-inner');
  modal.style.background='linear-gradient(155deg,'+bg+')';
  modal.style.border='1px solid '+fv.stripe;
  modal.style.boxShadow='0 0 56px '+fv.stripe+'33';
  const rel=ch.connections.map(con=>{
    const t=C.find(x=>x.id===con.to);
    const tf=f(t&&t.faction||'human');
    return '<button type="button" class="conn-item" data-open="'+esc(con.to)+'"><span class="conn-dot" style="background:'+tf.stripe+'"></span><span><span class="conn-name">'+(t?esc(t.name):esc(con.to))+'</span><span class="conn-rel"> — '+esc(con.label)+'</span></span></button>';
  }).join('');
  modal.innerHTML=
    '<button type="button" class="m-close" data-close="1" aria-label="Close record">×</button>'+
    '<div class="m-bar" style="background:'+fv.stripe+'"></div>'+
    '<p class="m-label">'+esc(fv.label+' · '+ch.rank+' · '+ch.chapter)+'</p>'+
    '<h2 class="m-name" id="modal-title" style="color:'+fv.name+'">'+esc(ch.name)+'</h2>'+
    '<p class="m-epithet">'+esc(ch.epithet)+'</p>'+
    (ch.source?'<p class="m-source">'+esc(ch.source)+'</p>':'')+
    '<div class="m-div"></div>'+
    '<h3 class="m-sh">THE RECORD</h3>'+
    '<p class="m-body">'+esc(ch.body)+'</p>'+
    '<blockquote class="m-quote">'+esc(ch.quote)+'</blockquote>'+
    '<div class="m-div"></div>'+
    '<h3 class="m-sh">ROLE IN THE CODEX</h3>'+
    '<p class="m-body">'+esc(ch.role)+'</p>'+
    '<div class="m-div"></div>'+
    '<h3 class="m-sh">RELATIONSHIPS</h3>'+
    '<div class="conn-list">'+rel+'</div>'+
    '<div class="m-tags">'+(ch.books||[]).map(b=>'<span class="m-tag">'+esc(b)+'</span>').join('')+'<span class="m-tag">'+esc(fv.label)+'</span></div>'+
    '<div class="m-div"></div>'+
    '<h3 class="m-sh">IN THE LIBRARY</h3>'+
    '<div class="m-body" id="modal-library">Looking in the Library…</div>';
  if(window.BTTLibrary){
    BTTLibrary.forCodexName(ch.name).then(function(entries){
      var box=document.getElementById('modal-library');
      if(!box)return;
      if(!entries.length){box.textContent='No Library entries for this record yet.';return;}
      box.innerHTML=entries.map(function(entry){
        return '<a href="library.html#'+esc(entry.id)+'">'+esc(entry.title)+'</a>';
      }).join('');
    }).catch(function(){
      var box=document.getElementById('modal-library');
      if(box)box.textContent='The Library could not be opened.';
    });
  }
  mbg.hidden=false;
  mbg.classList.add('open');
  document.body.style.overflow='hidden';
  const closeBtn=modal.querySelector('.m-close');
  if(closeBtn)closeBtn.focus();
}
function closeMBG(e){if(e.target===document.getElementById('mbg'))closeModal();}

function cardButton(c){
  const fv=f(c.faction);
  const search=[c.name,c.role,c.epithet,c.chapter,(c.books||[]).join(' ')].join(' ').toLowerCase();
  return '<button type="button" class="char-card '+fv.card+'" data-faction="'+esc(c.faction)+'" data-books="'+esc((c.books||[]).join('|'))+'" data-search="'+esc(search)+'" data-open="'+esc(c.id)+'">'+
    '<span class="card-sheen"></span><span class="card-stripe" style="background:'+fv.stripe+'"></span>'+
    '<span class="card-body"><span class="card-top"><span class="card-badge" style="background:'+fv.tagBg+';color:'+fv.tagC+';border:1px solid '+fv.tagB+'">'+esc(fv.label)+'</span><span class="card-books">'+(c.books||[]).map(b=>'<span class="card-book">'+esc(b)+'</span>').join('')+'</span></span>'+
    '<span class="card-name" style="color:'+fv.name+'">'+esc(c.name)+'</span>'+
    '<span class="card-role">'+esc(c.role)+'</span>'+
    '<span class="card-epithet" style="color:'+fv.tagC+'">'+esc(c.epithet)+'</span></span></button>';
}
function renderRecords(){
  const el=document.getElementById('records-main');
  if(el.dataset.rendered)return;el.dataset.rendered='1';
  const z=C.find(c=>c.id==='zeruel'),s=C.find(c=>c.id==='samyaza');
  let html='<div class="rule">THE ANGELIC RECORD — IN ORDER OF BEING</div>';
  html+='<button type="button" class="lamb-entry" data-open="the-lamb"><span class="lamb-rays"></span><span class="lamb-above">ETERNAL · ABOVE ALL ERAS · ALL BOOKS</span><span class="lamb-name">The Lamb Slain</span><span class="lamb-epithet">FROM BEFORE THE FOUNDATION OF THE WORLD</span><span class="lamb-div"></span><span class="lamb-quote">“Far above us, unseen by any but the Son Himself, the Lamb stood slain from before the foundation of the world. Neither of us knew that yet.”</span><span class="lamb-btn">CONSULT THE ETERNAL RECORD</span></button>';
  html+='<p class="narrator-kicker">ETERNAL WITNESSES — NARRATORS OF ALL AGES</p><div class="narrators">';
  html+=narCard(z,'nc-z','#e4c56e','rgba(228,197,110,.1)','#f6e2a8');
  html+=narCard(s,'nc-s','#c4b0e8','rgba(176,157,224,.12)','#e4d8fa');
  html+='</div>';
  html+='<div class="filter-bar"><div class="filter-row"><label class="filter-label" for="codex-search">SEARCH</label><input id="codex-search" class="codex-search" type="search" placeholder="Find a name" autocomplete="off" oninput="setSearch(this.value)"></div><div class="fdiv"></div><div class="filter-row"><span class="filter-label">BOOK</span><button type="button" class="filter-btn" data-ftype="book" aria-pressed="false" onclick="setBookFilter(\'BOOK I\',this)">BOOK I</button><button type="button" class="filter-btn" data-ftype="book" aria-pressed="false" onclick="setBookFilter(\'BOOK II\',this)">BOOK II</button><button type="button" class="filter-clear" onclick="clearFilters()">CLEAR</button></div><div class="fdiv"></div><div class="filter-row"><span class="filter-label">ERA</span>'+ERAS.map(e=>'<button type="button" class="filter-btn" data-ftype="era" aria-pressed="false" onclick="setEraFilter(\''+e.id+'\',this)">'+esc(e.name.replace('THE ',''))+'</button>').join('')+'</div><div class="fdiv"></div><div class="filter-row"><span class="filter-label">FACTION</span>'+Object.entries(FAC).filter(([k])=>k!=='eternal').map(([k,v])=>'<button type="button" class="filter-btn" data-ftype="fac" aria-pressed="false" onclick="setFacFilter(\''+k+'\',this)">'+esc(v.label)+'</button>').join('')+'</div></div>';
  html+='<p class="empty-state" id="empty-state" hidden>No records match. <button type="button" class="filter-clear" onclick="clearFilters()">Clear filters</button></p>';
  ERAS.forEach(era=>{
    const chars=C.filter(c=>c.era===era.id&&c.id!=='zeruel'&&c.id!=='samyaza'&&c.id!=='the-lamb');
    if(!chars.length)return;
    html+='<section class="era-section" data-era="'+era.id+'"><div class="era-header"><span class="era-swatch" style="background:'+era.color+'"></span><h3 class="era-name-h">'+esc(era.name)+'</h3><p class="era-date-h">'+esc(era.date)+'</p></div><div class="era-grid">';
    chars.forEach(c=>{html+=cardButton(c);});
    html+='</div></section>';
  });
  el.innerHTML=html;
}
function narCard(c,cls,stripe,stripeBg,nameColor){
  const fv=f(c.faction);
  return '<button type="button" class="'+cls+' nc" data-open="'+esc(c.id)+'"><span class="nc-sheen" style="background:linear-gradient(135deg,'+stripeBg+' 0%,transparent 60%)"></span><span class="nc-body"><span class="nc-bar" style="background:'+stripe+'"></span><span class="nc-kicker" style="color:'+stripe+'">'+esc(fv.label+' · '+c.rank)+'</span><span class="nc-name" style="color:'+nameColor+'">'+esc(c.name)+'</span><span class="nc-epithet">'+esc(c.epithet)+'</span><span class="nc-quote">'+esc(c.quote)+'</span><span class="nc-role">'+esc(c.role)+'</span><span class="lamb-btn">CONSULT THE RECORD</span></span></button>';
}
