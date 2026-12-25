/* Sala Giochi post-Natale: attivazione dal 26/12 a Roma o anteprima genitore. */
(()=>{'use strict';
 const params=new URLSearchParams(location.search),preview=params.has('anteprima'),parentPreview=preview&&params.has('tutte-missioni');
 if(preview&&!parentPreview)return;
 const previewQuery=new URLSearchParams([...params].filter(([k])=>['anteprima','tutte-missioni','giorno','ora'].includes(k)));
 const postChristmas=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())>='2026-12-26';
 const $=id=>document.getElementById(id);
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
 const button=(label,fn)=>{const b=node('button',label,'smallbtn');b.type='button';b.addEventListener('click',fn);return b};
 const gameURL=(path,game)=>{const q=new URLSearchParams({v:'269'});if(game)q.set('game',game);if(parentPreview)for(const[k,v]of previewQuery)q.set(k,v);return 'arcade/'+path+'?'+q.toString()};
 let installed=false,lastActive=false,stopSlideshow=()=>{};
 function install(){
  if((!parentPreview&&!postChristmas())||installed||!window.ElfNavigation)return;
  installed=true;document.body.classList.add('elf-post-christmas');
  const title=document.querySelector('main>header h1');if(title)title.textContent='Lumi & Rudy · Sala Giochi';
  const subtitle=document.querySelector('main>header h1+div');if(subtitle)subtitle.textContent='Le avventure continuano!';
  const home=$('control-home'),lab=$('control-lab'),mail=$('mail-launch'),missions=$('control-missions');
  home.querySelector('strong').textContent='Cartoline';lab.querySelector('strong').textContent='Sala Giochi';mail.querySelector('strong').textContent='Posta';
  home.querySelector('svg').innerHTML='<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="2"/><path d="m3 17 6-5 4 3 3-4 5 5"/>';
  const nav=$('control-menu');nav.prepend(lab);nav.append(home,mail,missions);
  const css=document.createElement('style');css.textContent=`
   .elf-post-christmas #control-menu{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:5px;margin:12px 0}
   .elf-post-christmas #control-menu .control-tab{flex-direction:column;min-height:44px;padding:5px 2px;gap:2px;border-radius:8px}
   .elf-post-christmas #control-menu .control-tab strong{font-size:.74rem;line-height:1.15}
   .elf-post-christmas #control-menu .control-tab svg{width:18px;height:18px}
   .elf-post-christmas #control-menu .control-dot{top:4px;right:5px}
   .elf-post-christmas main>header{padding-bottom:10px;gap:8px}.elf-post-christmas main>header h1{font-size:clamp(1.7rem,5vw,2.7rem)}
   .elf-post-christmas #control-lab-pane .lab-tool:not(#free-keyboard-open),.elf-post-christmas #lab-empty{display:none!important}
   .elf-post-christmas #agent-lab .ops-heading{display:none}.elf-post-christmas #agent-lab .lab-grid{margin-top:8px}
   .elf-arcade-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0 18px}
   .elf-arcade-tile{min-width:0;min-height:120px;display:flex;flex-direction:column;gap:4px;background:linear-gradient(145deg,#305e53,#173d3c);border:1px solid #76968c;color:#fff0ca;text-decoration:none;padding:14px;border-radius:16px;box-shadow:0 6px 15px #091a1a55}
   .elf-arcade-tile>span{font-size:2rem;line-height:1.05}.elf-arcade-tile strong{font-size:1.04rem;line-height:1.18}.elf-arcade-tile small{color:#c3d7c8;font-size:.81rem;line-height:1.25}
   .elf-arcade-tile:focus-visible,.elf-slideshow button:focus-visible{outline:2px solid #e8cd85;outline-offset:3px}
   .elf-post-christmas #control-home-pane:not(.show-original-archive)>.hero,.elf-post-christmas #control-home-pane:not(.show-original-archive)>.dashboard{display:none!important}
   .elf-slideshow{background:#f8efd9;color:#233b34;border-radius:18px;padding:clamp(12px,3vw,24px);margin:12px 0}
   .elf-slide-controls{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap;margin:8px 0 14px}
   .elf-slide-controls button{min-height:44px;min-width:44px}.elf-slide-controls select{flex:1;min-width:108px;padding:8px;color:#213b34;background:#fff9eb;border:1px solid #8eaa91;border-radius:8px;font:inherit}
   .elf-slide-card{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;touch-action:pan-y}.elf-slide-card img{width:100%;height:auto;max-height:65vh;object-fit:contain;display:block;border-radius:12px;background:#193b3c}
   .elf-slide-card h3{margin:8px 0}.elf-slide-card p{white-space:pre-line}.elf-slide-meta{font-size:.8rem;color:#64715b;font-weight:700}
   .elf-archive-toggle{display:block;margin:10px auto 18px}
   @media(min-width:800px){.elf-slide-card{grid-template-columns:1.2fr 1fr;align-items:start}}
   @media(max-width:680px){.elf-arcade-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.elf-arcade-tile{min-height:106px;padding:12px}.elf-arcade-tile>span{font-size:1.65rem}}
   @media(prefers-reduced-motion:reduce){.elf-post-christmas *{scroll-behavior:auto!important}}
  `;document.head.append(css);
  const pane=$('control-lab-pane'),catalog=node('section',null,'elf-arcade-home');catalog.id='arcade-welcome';
  catalog.append(node('h2','La Sala Giochi degli Elfi'),node('p','Scegli un gioco e comincia la tua prossima avventura!'));
  const grid=node('div',null,'elf-arcade-grid');
  const games=[['🧱','Tetris','Maratona e sfida 25 righe','tetris.html'],['🎾','Pong','Sfida a due giocatori','pong.html'],['❄️','Bricks','20 livelli','index.html','bricks'],['🃏','Memory','10 livelli · fino a 30 carte','index.html','memory'],['🍪','Pac-Man','10 livelli','index.html','pacman'],['🔐','Cassaforte','Mastermind · 10 sfide','index.html','safe'],['🏮','Sentiero','10 percorsi di memoria','index.html','lanterns'],['🔍','Cerca l’intruso','10 livelli','index.html','search']];
  for(const [icon,name,description,path,game] of games){const a=node('a',null,'elf-arcade-tile');a.href=gameURL(path,game);a.append(node('span',icon),node('strong',name),node('small',description));grid.append(a)}
  catalog.append(grid);pane.prepend(catalog);$('lab-empty').hidden=true;
  const archive=$('control-home-pane'),slideshow=node('section',null,'elf-slideshow'),slides=[];
  for(const [day,d] of Object.entries(window.ELF_DAYS||{}).sort((a,b)=>+a[0]-+b[0])){slides.push({day,d,message:d,part:0,total:1+(d.communications||[]).length});(d.communications||[]).forEach((message,i)=>slides.push({day,d,message,part:i+1,total:1+d.communications.length}))}
  slideshow.append(node('h2','Cartoline e ricordi di Natale'));
  const controls=node('div',null,'elf-slide-controls'),card=node('article',null,'elf-slide-card'),pos=node('span',null,'elf-slide-meta'),date=node('select');date.setAttribute('aria-label','Scegli una cartolina');
  slides.forEach((s,i)=>{const o=node('option',s.day+' dicembre'+(s.total>1?' · '+(s.part+1):''));o.value=String(i);date.append(o)});
  let index=0,playing=false,timer=null,touch=null;
  const play=button('▶',()=>playing?pause():start());play.setAttribute('aria-label','Riproduci slideshow');
  function pause(){playing=false;clearInterval(timer);timer=null;play.textContent='▶';play.setAttribute('aria-label','Riproduci slideshow')}
  function start(){if(!slides.length)return;playing=true;play.textContent='Ⅱ';play.setAttribute('aria-label','Pausa slideshow');timer=setInterval(()=>show(index+1),20000)}
  function show(next){if(!slides.length)return;index=(next+slides.length)%slides.length;const s=slides[index];date.value=String(index);pos.textContent=(index+1)+' / '+slides.length;card.replaceChildren();
   if(s.d.image){const img=node('img');img.src=s.d.image;img.alt=s.d.imageAlt||'Cartolina degli elfi';card.append(img)}
   const copy=node('div');copy.append(node('div',s.day+' dicembre 2026'+(s.total>1?' · Comunicazione '+(s.part+1)+' di '+s.total:''),'elf-slide-meta'),node('h3',s.d.title||''),node('strong',s.message.headline||''),node('p',s.message.text||''),node('em','Lumi e Rudy'));card.append(copy);
  }
  const prev=button('‹',()=>{pause();show(index-1)}),next=button('›',()=>{pause();show(index+1)});prev.setAttribute('aria-label','Cartolina precedente');next.setAttribute('aria-label','Cartolina successiva');
  date.addEventListener('change',()=>{pause();show(Number(date.value))});controls.append(prev,date,next,play,pos);slideshow.append(controls,card);
  card.addEventListener('touchstart',e=>{touch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});card.addEventListener('touchend',e=>{if(!touch)return;const x=e.changedTouches[0].clientX-touch[0],y=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5){pause();show(index+(x<0?1:-1))}},{passive:true});card.addEventListener('touchcancel',()=>{touch=null},{passive:true});
  slideshow.addEventListener('keydown',e=>{if(e.target===date)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pause();show(index+(e.key==='ArrowLeft'?-1:1))}});
  stopSlideshow=pause;show(0);const archiveToggle=button('Rivedi mappa e calendario',()=>{const open=archive.classList.toggle('show-original-archive');archiveToggle.textContent=open?'Nascondi mappa e calendario':'Rivedi mappa e calendario';archiveToggle.setAttribute('aria-expanded',String(open))});archiveToggle.classList.add('elf-archive-toggle');archiveToggle.setAttribute('aria-expanded','false');
  archive.prepend(slideshow,archiveToggle);document.title='Lumi & Rudy · Sala Giochi';
  window.addEventListener('elf-section-change',e=>{if(e.detail.section!=='centrale')stopSlideshow()});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSlideshow()});
  window.ElfNavigation.refresh();
 }
 function section(){return {'#diario':'centrale','#cartoline':'centrale','#missioni':'missioni','#posta':'posta'}[location.hash]||'laboratorio'}
 function refresh(){install();if(!installed)return;const active=!$('secure').hidden;if(active&&!lastActive)window.ElfNavigation.select(section(),false,false);if(!active)stopSlideshow();lastActive=active}
 const mo=new MutationObserver(refresh);mo.observe($('secure'),{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('DOMContentLoaded',refresh);window.addEventListener('pageshow',refresh);window.addEventListener('hashchange',()=>{if(installed&&!$('secure').hidden)window.ElfNavigation.select(section())});setInterval(refresh,60000);
 refresh();
})();
