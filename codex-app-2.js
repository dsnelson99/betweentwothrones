function renderChronicle(){
  const el=document.getElementById('chronicle-main');
  if(el.dataset.rendered)return;el.dataset.rendered='1';
  let html='';
  ERAS.forEach(era=>{
    const chars=C.filter(c=>c.era===era.id&&c.id!=='zeruel'&&c.id!=='samyaza'&&c.id!=='the-lamb');
    html+='<article class="era-block"><div class="era-node" aria-hidden="true"><div class="era-node-dot" style="background:'+era.color+'"></div></div><h3 class="era-block-name">'+esc(era.name)+'</h3><p class="era-block-date">'+esc(era.date)+'</p><p class="era-block-desc">'+esc(era.desc)+'</p>'+(chars.length?'<div class="era-chars">'+chars.map(c=>'<button type="button" class="era-char-pill" data-open="'+esc(c.id)+'">'+esc(c.name)+'</button>').join('')+'</div>':'')+'<div class="era-events">'+era.events.map(ev=>'<div class="era-event" style="border-color:'+era.color+'"><h4 class="era-event-name">'+esc(ev.name)+'</h4><blockquote class="era-event-quote">'+esc(ev.quote)+'</blockquote><p class="era-event-desc">'+esc(ev.desc)+'</p></div>').join('')+'</div></article>';
  });
  el.insertAdjacentHTML('beforeend',html);
}
function renderLore(){
  const filters=document.getElementById('lore-filters');
  if(filters.dataset.rendered)return;filters.dataset.rendered='1';
  filters.innerHTML='<button type="button" class="lore-filter-btn active" aria-pressed="true" onclick="filterLore(\'all\',this)">ALL</button>'+ERAS.map(e=>'<button type="button" class="lore-filter-btn" aria-pressed="false" onclick="filterLore(\''+e.id+'\',this)">'+esc(e.name.replace('THE ',''))+'</button>').join('');
  document.getElementById('lore-list').innerHTML=LORE.map(l=>{
    const era=ERAS.find(e=>e.id===l.era);
    return '<article class="lore-card" data-era="'+esc(l.era)+'"><div class="lore-top"><span class="lore-type">'+esc(l.type)+'</span>'+(era?'<span class="lore-era"><span class="era-swatch" style="background:'+era.color+'"></span>'+esc(era.name.replace('THE ',''))+'</span>':'')+'</div><h3 class="lore-title">'+esc(l.title)+'</h3><p class="lore-desc">'+esc(l.desc)+'</p>'+(l.source?'<p class="m-source">'+esc(l.source)+'</p>':'')+'</article>';
  }).join('');
}
function filterLore(eraId,btn){
  document.querySelectorAll('.lore-filter-btn').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
  btn.classList.add('active');
  btn.setAttribute('aria-pressed','true');
  document.querySelectorAll('.lore-card').forEach(card=>{
    const hide=eraId!=='all'&&card.dataset.era!==eraId;
    card.classList.toggle('hidden',hide);
    card.hidden=hide;
  });
}

var animId=null,tick=0,hovered=null,cachedW=0,cachedH=0,cachedPos={};
var view={scale:1,x:0,y:0};
var running=false;
var LOGICAL_W=1680,LOGICAL_H=1180;
function getPos(W,H){
  const cx=W/2,cy=H/2;
  const sx=W/1400,sy=H/800;
  const s=Math.min(sx,sy)*0.92;
  return{
    'the-lamb':{x:cx,y:cy},
    'zeruel':{x:cx-200*s,y:cy-80*s},
    'samyaza':{x:cx+200*s,y:cy-80*s},
    'adam':{x:cx-340*s,y:cy+55*s},
    'eve':{x:cx-230*s,y:cy+185*s},
    'abel':{x:cx-310*s,y:cy+185*s},
    'cain':{x:cx-240*s,y:cy-240*s},
    'seth':{x:cx-400*s,y:cy+225*s},
    'jubal':{x:cx+40*s,y:cy-360*s},
    'the-watchers':{x:cx+620*s,y:cy-170*s},
    'the-nephilim':{x:cx+415*s,y:cy-85*s},
    'noah':{x:cx-360*s,y:cy-65*s},
    'shem':{x:cx-445*s,y:cy-150*s},
    'ham':{x:cx-410*s,y:cy+90*s},
    'japheth':{x:cx-265*s,y:cy+255*s},
    'canaan':{x:cx-133*s,y:cy+135*s},
    'nimrod':{x:cx-150*s,y:cy-330*s},
    'babel':{x:cx+95*s,y:cy-155*s},
    'azazel':{x:cx+400*s,y:cy-360*s},
    'armaros':{x:cx+230*s,y:cy-430*s},
    'ohyah':{x:cx+540*s,y:cy-280*s},
    'hahyah':{x:cx+590*s,y:cy-30*s},
    'mahway':{x:cx+250*s,y:cy+30*s},
    'enoch':{x:cx-50*s,y:cy-220*s},
    'cush':{x:cx-40*s,y:cy-400*s},
    'mizraim':{x:cx-520*s,y:cy+40*s},
    'put':{x:cx-500*s,y:cy+160*s},
    'asshur':{x:cx-560*s,y:cy-250*s},
    'arphaxad':{x:cx-620*s,y:cy-80*s},
    'kainan':{x:cx-700*s,y:cy-180*s},
    'eber':{x:cx-640*s,y:cy+40*s},
    'peleg':{x:cx-700*s,y:cy+150*s},
    'joktan':{x:cx-560*s,y:cy+180*s},
    'mastema':{x:cx+360*s,y:cy+180*s},
    'terah':{x:cx-200*s,y:cy+360*s},
    'abram':{x:cx-40*s,y:cy+400*s},
    'melchizedek':{x:cx+140*s,y:cy+340*s}
  };
}
function cssBox(){
  const cvs=document.getElementById('cvs');
  const rect=cvs.getBoundingClientRect();
  return {cvs,rect,sx:rect.width?cvs.width/rect.width:1,sy:rect.height?cvs.height/rect.height:1};
}
function fitView(zoom){
  const {cvs}=cssBox();
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  Object.values(cachedPos).forEach(p=>{
    minX=Math.min(minX,p.x-90);minY=Math.min(minY,p.y-70);
    maxX=Math.max(maxX,p.x+90);maxY=Math.max(maxY,p.y+36);
  });
  const bw=Math.max(1,maxX-minX),bh=Math.max(1,maxY-minY);
  const pad=36*(cvs.width/ (cvs.clientWidth||cvs.width));
  const s=Math.min((cvs.width-pad*2)/bw,(cvs.height-pad*2)/bh);
  view.scale=s*(zoom||1);
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  view.x=cvs.width/2-cx*view.scale;
  view.y=cvs.height/2-cy*view.scale;
}
function zoomAt(clientX,clientY,factor){
  const {cvs,rect,sx,sy}=cssBox();
  const mx=(clientX-rect.left)*sx;
  const my=(clientY-rect.top)*sy;
  const next=Math.min(5,Math.max(0.35,view.scale*factor));
  const k=next/view.scale;
  view.x=mx-(mx-view.x)*k;
  view.y=my-(my-view.y)*k;
  view.scale=next;
  if(!running)drawFrame();
}
function hitTest(clientX,clientY){
  const {cvs,rect,sx,sy}=cssBox();
  const mx=(clientX-rect.left)*sx;
  const my=(clientY-rect.top)*sy;
  const wx=(mx-view.x)/view.scale;
  const wy=(my-view.y)/view.scale;
  const slop=(30*sx)/view.scale;
  let found=null,best=Infinity;
  for(const c of C){
    const p=cachedPos[c.id];if(!p)continue;
    const isL=c.id==='the-lamb',isN=c.id==='zeruel'||c.id==='samyaza';
    const base=isL?28:isN?22:16;
    const r=Math.max(base,slop);
    const d=Math.hypot(wx-p.x,wy-p.y);
    if(d<r&&d<best){best=d;found=c.id;}
  }
  return found;
}
function drawFrame(){
  const cvs=document.getElementById('cvs');
  const ctx=cvs.getContext('2d');
  const W=cvs.width,H=cvs.height;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#0a0806';
  ctx.fillRect(0,0,W,H);
  ctx.setTransform(view.scale,0,0,view.scale,view.x,view.y);
  const edges=[];
  const seen=new Set();
  C.forEach(c=>c.connections.forEach(con=>{
    const key=[c.id,con.to].sort().join('|');
    if(seen.has(key))return;seen.add(key);edges.push([c.id,con.to]);
  }));
  edges.forEach(([a,b])=>{
    const pa=cachedPos[a],pb=cachedPos[b];if(!pa||!pb)return;
    const hi=hovered===a||hovered===b;
    ctx.beginPath();ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);
    ctx.strokeStyle=hi?'rgba(228,197,110,.75)':'rgba(228,197,110,.2)';
    ctx.lineWidth=(hi?2.2:1)/view.scale;
    ctx.stroke();
  });
  const screen=cssBox().sx||1;
  C.forEach(c=>{
    const p=cachedPos[c.id];if(!p)return;
    const fv=f(c.faction);
    const isH=hovered===c.id,isLamb=c.id==='the-lamb',isNar=c.id==='zeruel'||c.id==='samyaza';
    const r=isLamb?26:isNar?18:14;
    const pulse=(!reducedMotion&&(isLamb||isNar))?Math.sin(tick*0.03+(isNar&&c.id==='samyaza'?Math.PI:0))*(isLamb?3:1.2):0;
    if(isH||isLamb||isNar){
      const gr=ctx.createRadialGradient(p.x,p.y,r,p.x,p.y,r+pulse+(isH?28:18));
      gr.addColorStop(0,fv.stripe+'66');gr.addColorStop(1,'transparent');
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,r+pulse+(isH?28:18),0,Math.PI*2);ctx.fill();
    }
    ctx.beginPath();ctx.arc(p.x,p.y,r+pulse,0,Math.PI*2);
    ctx.fillStyle='rgba(14,11,6,.96)';ctx.fill();
    ctx.strokeStyle=fv.stripe;ctx.lineWidth=(isH?2.5:1.6)/view.scale;ctx.stroke();
    ctx.beginPath();ctx.arc(p.x,p.y,isLamb?5:3.5,0,Math.PI*2);
    ctx.fillStyle=fv.stripe;ctx.fill();
    const fontPx=(isLamb?16:15)*screen/view.scale;
    ctx.font='600 '+fontPx+'px Cinzel,serif';
    ctx.textAlign='center';ctx.textBaseline='top';
    const label=c.name.toUpperCase();
    ctx.lineWidth=4*screen/view.scale;
    ctx.strokeStyle='rgba(10,8,6,.92)';
    ctx.strokeText(label,p.x,p.y+r+pulse+8);
    ctx.fillStyle=isH?fv.name:'#f4ead8';
    ctx.fillText(label,p.x,p.y+r+pulse+8);
  });
}
function loop(){
  if(!running)return;
  tick++;
  drawFrame();
  animId=requestAnimationFrame(loop);
}
function startLoop(){
  if(reducedMotion||running)return;
  running=true;loop();
}
function stopWeb(){
  running=false;
  if(animId){cancelAnimationFrame(animId);animId=null;}
}
function sizeCanvas(){
  const cvs=document.getElementById('cvs');
  const wrap=cvs.parentElement;
  const rect=wrap.getBoundingClientRect();
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const w=Math.max(320,rect.width||wrap.clientWidth||800);
  const h=Math.max(420,rect.height||wrap.clientHeight||640);
  cvs.width=Math.floor(w*dpr);
  cvs.height=Math.floor(h*dpr);
  cachedW=cvs.width;cachedH=cvs.height;
  cachedPos=getPos(LOGICAL_W,LOGICAL_H);
}
