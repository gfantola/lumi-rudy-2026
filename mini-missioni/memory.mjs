export function makeDeck(symbols,count,random=Math.random) {
 if(!Number.isInteger(count)||count<1||count>symbols.length||new Set(symbols).size!==symbols.length)throw Error('Coppie non valide');
 const deck=symbols.slice(0,count).flatMap(x=>[x,x]);
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}return deck;
}

export function mountMemory({root,onComplete,config={}}){
 const symbols=['🎄','🎁','🧣','🦌','⛄','⭐','🛷','🔔','🕯️','🧤','🧦','🍪','🎵','❄️','🏠'];
 const deck=makeDeck(symbols,[10,12,15].includes(config.pairs)?config.pairs:10),matched=new Set();let first=-1,second=-1,timeout=0,closed=false,turn=0;
 root.innerHTML='<p class="game-tip">Trovate tutte le coppie. Alternatevi nel girare le carte, senza limiti di tentativi.</p><div class="game-status" aria-live="polite"></div><div class="memory-grid"></div>';
 const grid=root.querySelector('.memory-grid'),status=root.querySelector('.game-status');
 const cards=deck.map((symbol,i)=>{const b=document.createElement('button');b.type='button';b.className='memory-card';b.addEventListener('click',()=>flip(i));grid.append(b);return b;});
 function draw(){cards.forEach((b,i)=>{const open=matched.has(i)||first===i||second===i;b.textContent=open?deck[i]:'✦';b.classList.toggle('open',open);b.classList.toggle('matched',matched.has(i));b.disabled=matched.has(i)||first===i||second!==-1;b.setAttribute('aria-label','Carta '+(i+1)+(open?' '+deck[i]:' coperta'));});status.textContent='Coppie recuperate: '+matched.size/2+' / '+deck.length/2+' · Turno: Agente '+(turn%2===0?'M':'C');}
 function flip(i){
  if(closed||matched.has(i)||second!==-1||first===i)return;
  if(first===-1){first=i;draw();return;}
  second=i;draw();
  timeout=setTimeout(()=>{if(closed)return;if(deck[first]===deck[second]){matched.add(first);matched.add(second);}first=second=-1;turn++;draw();if(matched.size===deck.length)onComplete({pairs:deck.length/2});},deck[first]===deck[second]?350:(config.revealMs||800));
 }
 draw();return ()=>{closed=true;clearTimeout(timeout);root.replaceChildren();};
}
