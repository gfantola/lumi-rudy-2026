/* Post-Christmas entry point; no change to the original December flow. */
(()=>{'use strict';
 const params=new URLSearchParams(location.search),preview=params.has('anteprima'),parentPreview=preview&&params.has('tutte-missioni');
 if(preview&&!parentPreview)return;
 const previewQuery=new URLSearchParams([...params].filter(([k])=>['anteprima','tutte-missioni','giorno','ora'].includes(k)));
 const arcadeURL=parentPreview?'arcade/index.html?v=268&'+previewQuery.toString():'arcade/index.html?v=268';
 const postChristmas=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())>='2026-12-26';
 const $=id=>document.getElementById(id);
 let installed=false,lastActive=false;
 function install(){
  if((!parentPreview&&!postChristmas())||installed||!window.ElfNavigation)return;
  installed=true;
  const title=document.querySelector('main>header h1');if(title)title.textContent='Lumi & Rudy · Sala Giochi';
  const subtitle=document.querySelector('main>header h1+div');if(subtitle)subtitle.textContent='Le avventure continuano!';
  const home=$('control-home'),lab=$('control-lab'),mail=$('mail-launch');
  home.querySelector('strong').textContent='Diario 2026';lab.querySelector('strong').textContent='Sala Giochi';mail.querySelector('strong').textContent='Messaggi';
  const nav=$('control-menu');nav.prepend(lab);
  const pane=$('control-lab-pane');
  const css=document.createElement('style');css.textContent='#control-lab-pane .lab-tool:not(#free-keyboard-open){display:none!important} #control-lab-pane #lab-empty{display:none!important}';document.head.append(css);
  const hero=document.createElement('section');hero.id='arcade-welcome';
  hero.style.cssText='padding:18px;margin:12px 0;background:linear-gradient(135deg,#305e53,#173d3c);border:1px solid #d7bd75;border-radius:18px;color:#fff0ca';
  hero.innerHTML='<div style="font-size:.75rem;letter-spacing:.13em;text-transform:uppercase;color:#ead18b">Un ultimo regalo</div><h2 style="margin:6px 0;color:#fff0ca">La Sala Giochi degli Elfi</h2><p>Agenti, anche quando siamo lontani le nostre avventure continuano! Vi lasciamo tutti i giochi per allenarvi, sfidarvi e divertirvi insieme. Un abbraccio da Lumi e Rudy.</p><a class="smallbtn" style="display:inline-flex;min-height:44px;align-items:center;text-decoration:none" href="'+arcadeURL+'">🎮 Entra nella Sala Giochi ›</a>';
  pane.prepend(hero);
  $('lab-empty').hidden=true;
  document.title='Lumi & Rudy · Sala Giochi';
  // The official calendar, letters, unlocked clues and old scores remain in their original tabs.
 }
 function refresh(){install();if(!installed)return;const active=!$('secure').hidden;if(active&&!lastActive){const hash=location.hash;window.ElfNavigation.select(hash==='#diario'?'centrale':hash==='#missioni'?'missioni':'laboratorio',false,false)}lastActive=active}
 const mo=new MutationObserver(refresh);mo.observe($('secure'),{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('DOMContentLoaded',refresh);window.addEventListener('pageshow',refresh);window.addEventListener('hashchange',()=>{if(installed&&!$('secure').hidden)window.ElfNavigation.select(location.hash==='#missioni'?'missioni':location.hash==='#diario'?'centrale':'laboratorio')});setInterval(refresh,60000);
 refresh();
})();
