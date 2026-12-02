// v2.14: archivio Drive. Le autorizzazioni Drive proteggono i PDF anche se si conoscono gli URL.
import {getParentPrintContext} from './posta.js?v=2153';
const $=id=>document.getElementById(id);
const folder='https://drive.google.com/drive/folders/13jbI670OGrJw7JR9y_eQchSxQpXuqH1z';
// Etichette neutre: il repository pubblico non contiene titoli delle sorprese o PDF.
const shortcuts=[
['1 dicembre','1cMomU-bR0GpKYVEQfRZku6hl-Jm4cxrg'],
['2 dicembre','1ODTu4yxybr9ZiBX8kD7w9OesQZSGDxN2'],
['3 dicembre · Documento 1','1FOTlp_2FXHQQecRxgSQtwdu6dAOs0mjm'],
['3 dicembre · Documento 2','1m6R96HiXTNrbP0hgV9Qjn7zkZSJELMfX'],
['6 dicembre','1EuC6ueV7QrokSQ2wZRe3duoL9PKuC-au'],
['7 dicembre','1-QjeZBJ62z8JZ7XCboWlwiyRxk1c2l0p'],
['8 dicembre','1mQGbQHDj9v-dZzqJeFPJZxOwXnFiloiN'],
['10 dicembre · A4 orizzontale','16Ih7H7eIybJ7_o9_Zp-tNtPE3XLOpg7W'],
['11 dicembre','1Cj_aeJoXhExhIvJRjVrk0CkbepDo1wFC'],
['12 dicembre','1-MK48YEASek6nXkcDrh4gIe6n6bAb3nb']];
function el(tag,txt,cls){const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n}
function link(txt,url,cls){const a=el('a',txt,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function draw(authorized){$('print-library').hidden=!authorized;$('print-lock').hidden=authorized;$('print-folder').replaceChildren();$('print-list').replaceChildren();if(!authorized)return;
 $('print-folder').append(el('div','Archivio completo · sempre aggiornato','print-folder-label'),link('Apri cartella Google Drive ↗',folder,'mail-btn'));
 for(const [label,id] of shortcuts){const row=el('div',null,'print-row'),meta=el('div',null,'print-meta'),actions=el('div',null,'print-actions');meta.append(el('strong',label),el('small','PDF singolo'));actions.append(link('Apri / stampa ↗','https://drive.google.com/file/d/'+id+'/view','mail-btn'));row.append(meta,actions);$('print-list').append(row)}
}
try{const ctx=await getParentPrintContext();ctx.sdk.u.onAuthStateChanged(ctx.auth,user=>{draw(user?.uid===ctx.uid);$('print-feedback').textContent=''})}catch(e){draw(false);$('print-feedback').textContent='Connessione Firebase non disponibile. Ricarica la pagina dopo aver verificato Internet.'}
