// Four-section navigation. Seen markers are local, separate for preview and real.
(()=>{
 const $=id=>document.getElementById(id),secure=$('secure'),nav=$('control-menu');
 if(!secure||!nav)return;
 const preview=new URLSearchParams(location.search).has('anteprima'),storage='elf-control-seen-v1:'+(preview?'preview':'real');
 const panes={centrale:$('control-home-pane'),posta:$('control-mail'),missioni:$('control-mission-pane'),laboratorio:$('control-lab-pane')};
 const tabs=[...nav.querySelectorAll('[data-section]')];let current='centrale',seen=new Set(),wasActive=false;
 try{const data=JSON.parse(localStorage.getItem(storage)||'[]');if(Array.isArray(data))seen=new Set(data.filter(x=>typeof x==='string'));}catch{}
 function persist(){try{localStorage.setItem(storage,JSON.stringify([...seen]));}catch{}}
 function tokens(){
  const c=window.ElfMiniContext?.(),home=[],mission=[],lab=[];
  if(!c?.active||secure.hidden)return {centrale:home,missioni:mission,laboratorio:lab};
  for(let day=1;day<=Math.min(24,c.day);day++)home.push('day:'+day);
  for(const item of $('mini-list').querySelectorAll('[data-mission-id][data-available="true"]'))mission.push('mission:'+item.dataset.missionId);
  for(const item of $('special-mission-list').querySelectorAll('[data-special-id][data-available="true"]'))mission.push('special:'+item.dataset.specialId);
  for(const item of $('lab-grid').querySelectorAll('.lab-tool:not([hidden])'))lab.push('tool:'+item.id);
  for(const item of $('mini-rewards').querySelectorAll('[data-document-id]'))lab.push('document:'+item.dataset.documentId);
  return {centrale:home,missioni:mission,laboratorio:lab};
 }
 function dot(id,button,news,label){const d=$(id),b=$(button);if(d)d.hidden=!news;if(b)b.setAttribute('aria-label',label+(news?', novità da consultare':''));}
 function refresh(){
  if(secure.hidden){if(wasActive){wasActive=false;select('centrale',false,false);}return;}
  wasActive=true;const t=tokens();
  dot('home-dot','control-home',t.centrale.some(k=>!seen.has(k)),document.body.classList.contains('elf-post-christmas')?'Cartoline':'Centrale');
  dot('mission-dot','control-missions',t.missioni.some(k=>!seen.has(k)),'Missioni');
  dot('lab-dot','control-lab',t.laboratorio.some(k=>!seen.has(k)),document.body.classList.contains('elf-post-christmas')?'Sala Giochi':'Laboratorio agenti');
  $('missions-empty').hidden=!($('special-section').hidden&&$('mini-section').hidden);
  $('lab-empty').hidden=!( $('agent-lab').hidden&&$('mini-archive').hidden );
 }
 function select(name,ack=true,scroll=true){
  if(!(name in panes))return;current=name;
  for(const [key,pane] of Object.entries(panes))pane.hidden=key!==name;
  for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.section===name));
  $('mail-shell').hidden=name!=='posta'||preview||secure.hidden;
  $('mail-preview-note').hidden=!preview;
  if(ack&&!secure.hidden){for(const k of tokens()[name]||[])seen.add(k);persist();}
  refresh();
  window.dispatchEvent(new CustomEvent('elf-section-change',{detail:{section:name}}));
  if(scroll&&!secure.hidden)window.scrollTo({top:0,behavior:'auto'});
 }
 function resetPreview(){if(!preview)return;seen.clear();persist();refresh();}
 tabs.forEach(b=>b.addEventListener('click',()=>select(b.dataset.section)));
 const mo=new MutationObserver(refresh);
 mo.observe(secure,{attributes:true,attributeFilter:['hidden']});
 for(const id of ['mini-list','mini-rewards','calendar','special-mission-list'])mo.observe($(id),{childList:true});
 for(const id of ['lab-grid','agent-lab','mini-archive','mini-section','special-section'])mo.observe($(id),{attributes:true,attributeFilter:['hidden'],subtree:id==='lab-grid'});
 window.ElfNavigation={select,refresh,resetPreview,get current(){return current}};
 window.addEventListener('elf-mini-context',refresh);
 select('centrale',false,false);refresh();
})();