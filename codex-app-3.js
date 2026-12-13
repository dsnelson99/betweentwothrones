function bindCanvas(){
  const cvs=document.getElementById('cvs');
  if(cvs.dataset.bound)return;cvs.dataset.bound='1';
  const tip=document.getElementById('tip');
  const pointers=new Map();
  let drag=null;
  function placeTip(clientX,clientY,id){
    if(!id){tip.style.opacity='0';tip.textContent='';return;}
    const ch=C.find(x=>x.id===id);
    const rect=cvs.getBoundingClientRect();
    tip.textContent=ch.name+' — '+ch.epithet;
    tip.style.left=Math.min(rect.width-16,(clientX-rect.left)+14)+'px';
    tip.style.top=Math.max(8,(clientY-rect.top)-28)+'px';
    tip.style.opacity='1';
  }
  cvs.addEventListener('pointerdown',e=>{
    cvs.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1)drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y,moved:false};
  });
  cvs.addEventListener('pointermove',e=>{
    if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size>=2){
      const pts=[...pointers.values()];
      const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1;
      if(!cvs._pinch)cvs._pinch={dist,scale:view.scale};
      const factor=dist/cvs._pinch.dist;
      const cx=(pts[0].x+pts[1].x)/2,cy=(pts[0].y+pts[1].y)/2;
      view.scale=cvs._pinch.scale;
      zoomAt(cx,cy,factor);
      cvs._pinch.scale=view.scale;
      cvs._pinch.dist=dist;
      if(drag)drag.moved=true;
      return;
    }
    if(drag){
      const {sx,sy}=cssBox();
      const dx=(e.clientX-drag.x)*sx,dy=(e.clientY-drag.y)*sy;
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
      view.x=drag.vx+dx;view.y=drag.vy+dy;
      if(!running)drawFrame();
    }else{
      const id=hitTest(e.clientX,e.clientY);
      hovered=id;
      cvs.style.cursor=id?'pointer':'grab';
      placeTip(e.clientX,e.clientY,id);
      if(!running)drawFrame();
    }
  });
  function endPointer(e){
    const wasDrag=drag;
    pointers.delete(e.pointerId);
    if(pointers.size<2)cvs._pinch=null;
    if(pointers.size===0){
      if(wasDrag&&!wasDrag.moved){
        const id=hitTest(e.clientX,e.clientY);
        if(id)openModal(id);
      }
      drag=null;
      const id=hitTest(e.clientX,e.clientY);
      hovered=id;placeTip(e.clientX,e.clientY,id);
    }
  }
  cvs.addEventListener('pointerup',endPointer);
  cvs.addEventListener('pointercancel',endPointer);
  cvs.addEventListener('pointerleave',()=>{if(!drag){hovered=null;tip.style.opacity='0';}});
  cvs.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.1:0.9);},{passive:false});
  cvs.addEventListener('keydown',e=>{
    const step=48*(cssBox().sx||1);
    if(e.key==='ArrowLeft')view.x+=step;
    else if(e.key==='ArrowRight')view.x-=step;
    else if(e.key==='ArrowUp')view.y+=step;
    else if(e.key==='ArrowDown')view.y-=step;
    else if(e.key==='+'||e.key==='=')zoomAt(window.innerWidth/2,window.innerHeight/2,1.12);
    else if(e.key==='-'||e.key==='_')zoomAt(window.innerWidth/2,window.innerHeight/2,0.9);
    else if(e.key==='0'||e.key==='Home')fitView(1);
    else return;
    e.preventDefault();
    if(!running)drawFrame();
  });
  document.getElementById('zoom-in').addEventListener('click',()=>{const r=cvs.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1.2);});
  document.getElementById('zoom-out').addEventListener('click',()=>{const r=cvs.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,0.84);});
  document.getElementById('zoom-reset').addEventListener('click',()=>{fitView(1);if(!running)drawFrame();});
}
function renderWebIndex(){
  const list=document.getElementById('web-index-list');
  if(!list||list.dataset.rendered)return;
  list.dataset.rendered='1';
  const order=['the-lamb','zeruel','samyaza'].concat(C.map(c=>c.id).filter(id=>id!=='the-lamb'&&id!=='zeruel'&&id!=='samyaza'));
  list.innerHTML=order.map(id=>{
    const c=C.find(x=>x.id===id);if(!c)return '';
    return '<button type="button" data-open="'+esc(c.id)+'">'+esc(c.name)+'</button>';
  }).join('');
}
function frameView(){
  fitView(1);
  if(window.matchMedia('(max-width: 740px)').matches){
    const {cvs}=cssBox();
    const p=cachedPos['the-lamb'];
    if(!p)return;
    view.scale*=2.15;
    view.x=cvs.width/2-p.x*view.scale;
    view.y=cvs.height/2-p.y*view.scale;
  }
}
function initWeb(){
  const cvs=document.getElementById('cvs');
  if(!cvs)return;
  sizeCanvas();
  bindCanvas();
  renderWebIndex();
  frameView();
  drawFrame();
  startLoop();
}
var resizeTimer=null;
window.addEventListener('resize',()=>{
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>{
    if(!document.getElementById('v-web').classList.contains('active'))return;
    stopWeb();
    sizeCanvas();
    frameView();
    drawFrame();
    startLoop();
  },180);
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stopWeb();
  else if(document.getElementById('v-web').classList.contains('active'))startLoop();
});
function switchTab(name,btn){
  document.querySelectorAll('.view').forEach(v=>{v.classList.remove('active');v.hidden=true;});
  document.querySelectorAll('.tab').forEach(t=>{t.classList.remove('active');t.setAttribute('aria-selected','false');});
  const view=document.getElementById('v-'+name);
  view.classList.add('active');
  view.hidden=false;
  btn.classList.add('active');
  btn.setAttribute('aria-selected','true');
  if(name==='web'){stopWeb();setTimeout(initWeb,60);}
  else stopWeb();
  if(name==='records')renderRecords();
  if(name==='chronicle')renderChronicle();
  if(name==='lore')renderLore();
}
document.addEventListener('click',e=>{
  const opener=e.target.closest('[data-open]');
  if(opener){openModal(opener.getAttribute('data-open'));}
  if(e.target.closest('[data-close]'))closeModal();
});
document.addEventListener('keydown',e=>{
  const mbg=document.getElementById('mbg');
  if(!mbg.classList.contains('open')){
    if(e.key==='Escape'&&document.getElementById('nav-drawer')&&document.getElementById('nav-drawer').classList.contains('open'))return;
    return;
  }
  if(e.key==='Escape'){e.preventDefault();closeModal();return;}
  if(e.key!=='Tab')return;
  const modal=document.getElementById('modal-inner');
  const nodes=[...modal.querySelectorAll('button,[href],input,select,textarea')].filter(n=>!n.disabled&&n.offsetParent!==null);
  if(!nodes.length){e.preventDefault();return;}
  const first=nodes[0],last=nodes[nodes.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
});
var legend=document.getElementById('web-legend');
if(legend&&window.matchMedia('(min-width: 741px)').matches)legend.open=true;
window.addEventListener('load',()=>{setTimeout(initWeb,80);});

