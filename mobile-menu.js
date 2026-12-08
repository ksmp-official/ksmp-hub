const primary=new Set(['home','projects','tasks','participation']);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Reuse the same permission-filtered groups as desktop; omit destinations already in the bottom bar.
export function menuMarkup(groups,menus,symbols,page){
 const names=new Map(menus);
 return groups.map(([label,keys])=>[label,keys.filter(k=>!primary.has(k)&&names.has(k))]).filter(([,keys])=>keys.length).map(([label,keys])=>`<section class="more-group"><h3>${esc(label)}</h3><div class="more-grid">${keys.map(k=>`<button type="button" data-more-page="${esc(k)}"${page===k||page==='contacts'&&k==='mail'?' aria-current="page"':''}><span aria-hidden="true">${esc(symbols[k]||'·')}</span><span>${esc(names.get(k))}</span></button>`).join('')}</div></section>`).join('');
}
export function createMobileMenu({isReady,onNavigate}){
 const root=document.createElement('dialog');root.id='mobileMore';root.setAttribute('aria-labelledby','mobileMoreTitle');root.innerHTML='<div class="more-inner"><div class="more-handle" aria-hidden="true"></div><div class="more-head"><h2 id="mobileMoreTitle">メニュー</h2><button type="button" data-more-close aria-label="閉じる" autofocus>×</button></div><div class="more-content"></div></div>';document.body.append(root);
 const content=root.querySelector('.more-content'), handle=root.querySelector('.more-handle'), media=matchMedia('(max-width:760px)');
 let drag=null, dismissTimer=null;
 function resetSwipe(){
  if(dismissTimer!==null){clearTimeout(dismissTimer);dismissTimer=null;}
  const id=drag?.id;drag=null;
  if(id!==undefined&&handle.hasPointerCapture(id))handle.releasePointerCapture(id);
  root.classList.remove('more-dragging','more-settling');
  root.style.removeProperty('--more-offset');
 }
 const state=open=>{document.body.classList.toggle('mobile-more-open',open);const b=document.querySelector('#bottom [data-action="menu"]');if(b)b.setAttribute('aria-expanded',String(open));};
 function close(){resetSwipe();if(root.open)root.close();state(false);}
 function toggle(){if(root.open){close();return;}if(!media.matches||!isReady())return;root.showModal();state(true);}
 root.addEventListener('click',e=>{if(e.target===root||e.target.closest('[data-more-close]')){close();return;}const b=e.target.closest('[data-more-page]');if(b&&content.contains(b)&&isReady()){const k=b.dataset.morePage;close();onNavigate(k);}});
 // Only the handle captures gestures: menu content keeps native scrolling.
 handle.addEventListener('pointerdown',e=>{
  if(!root.open||!media.matches||!e.isPrimary||e.button!==0||drag||dismissTimer!==null)return;
  drag={id:e.pointerId,startY:e.clientY,lastY:e.clientY,lastTime:e.timeStamp,velocity:0,offset:0};
  root.classList.remove('more-settling');root.classList.add('more-dragging');
  root.style.setProperty('--more-offset','0px');
  handle.setPointerCapture(e.pointerId);
 });
 handle.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  const dt=e.timeStamp-drag.lastTime;
  if(dt>0){drag.velocity=(e.clientY-drag.lastY)/dt;drag.lastTime=e.timeStamp;drag.lastY=e.clientY;}
  drag.offset=Math.max(0,e.clientY-drag.startY);
  root.style.setProperty('--more-offset',`${drag.offset}px`);
 });
 function finishSwipe(e,cancelled=false){
  if(drag?.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId);
  const threshold=Math.min(100,root.offsetHeight*.3);
  const dismiss=!cancelled&&(d.offset>=threshold||(d.offset>=24&&d.velocity>.65&&e.timeStamp-d.lastTime<100));
  if(dismiss&&matchMedia('(prefers-reduced-motion: reduce)').matches){close();return;}
  root.classList.remove('more-dragging');root.classList.add('more-settling');
  root.style.setProperty('--more-offset',dismiss?`${root.offsetHeight+12}px`:'0px');
  if(dismiss)dismissTimer=setTimeout(close,190);
 }
 handle.addEventListener('pointerup',e=>finishSwipe(e));
 handle.addEventListener('pointercancel',e=>finishSwipe(e,true));
 handle.addEventListener('lostpointercapture',e=>finishSwipe(e,true));
 root.addEventListener('close',()=>{if(!root.open){resetSwipe();state(false);}});
 media.addEventListener('change',()=>{if(!media.matches)close();});
 return {toggle,close,clear(){close();content.replaceChildren();},update(groups,menus,symbols,page){content.innerHTML=menuMarkup(groups,menus,symbols,page);state(root.open);}};
}
