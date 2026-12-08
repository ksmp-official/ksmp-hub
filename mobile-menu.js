const primary=new Set(['home','projects','tasks','participation']);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Reuse the same permission-filtered groups as desktop; omit destinations already in the bottom bar.
export function menuMarkup(groups,menus,symbols,page){
 const names=new Map(menus);
 return groups.map(([label,keys])=>[label,keys.filter(k=>!primary.has(k)&&names.has(k))]).filter(([,keys])=>keys.length).map(([label,keys])=>`<section class="more-group"><h3>${esc(label)}</h3><div class="more-grid">${keys.map(k=>`<button type="button" data-more-page="${esc(k)}"${page===k||page==='contacts'&&k==='mail'?' aria-current="page"':''}><span aria-hidden="true">${esc(symbols[k]||'·')}</span><span>${esc(names.get(k))}</span></button>`).join('')}</div></section>`).join('');
}
export function createMobileMenu({isReady,onNavigate}){
 const root=document.createElement('dialog');root.id='mobileMore';root.setAttribute('aria-labelledby','mobileMoreTitle');root.innerHTML='<div class="more-inner"><div class="more-handle" aria-hidden="true"></div><div class="more-head"><h2 id="mobileMoreTitle">メニュー</h2><button type="button" data-more-close aria-label="閉じる" autofocus>×</button></div><div class="more-content"></div></div>';document.body.append(root);
 const content=root.querySelector('.more-content'), media=matchMedia('(max-width:760px)');
 const state=open=>{document.body.classList.toggle('mobile-more-open',open);const b=document.querySelector('#bottom [data-action="menu"]');if(b)b.setAttribute('aria-expanded',String(open));};
 function close(){if(root.open)root.close();state(false);}
 function toggle(){if(root.open){close();return;}if(!media.matches||!isReady())return;root.showModal();state(true);}
 root.addEventListener('click',e=>{if(e.target===root||e.target.closest('[data-more-close]')){close();return;}const b=e.target.closest('[data-more-page]');if(b&&content.contains(b)&&isReady()){const k=b.dataset.morePage;close();onNavigate(k);}});
 root.addEventListener('close',()=>{if(!root.open)state(false);});
 media.addEventListener('change',()=>{if(!media.matches)close();});
 return {toggle,close,clear(){close();content.replaceChildren();},update(groups,menus,symbols,page){content.innerHTML=menuMarkup(groups,menus,symbols,page);state(root.open);}};
}
