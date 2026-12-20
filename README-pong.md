# Wimbledon Pong – Lumi & Rudy 2026

Versione 3.1 – 3 dicembre 2026. Prototipo autonomo pubblicato per il collaudo, non integrato nella missione ufficiale.

## Avvio
Aprire `wimbledon-pong-test.html` in un browser moderno. Non richiede librerie esterne. Per il collaudo su iPad, servire il file via HTTPS e aprirlo in Safari in orizzontale. La modalità fullscreen dipende dal supporto del browser; in alternativa usare la visualizzazione a tutto schermo disponibile tramite l'aggiunta alla schermata Home, se supportata.

## Regole
Due agenti cooperano: 12, 20, 30 rinvii consecutivi. Un rinvio vale un punto; la perdita della pallina azzera solo il livello corrente. Nessun limite ai tentativi. Pulsanti touch simultanei ai lati; W/S e frecce su/giù su desktop. P o Esc per la pausa (il browser può intercettare Esc in fullscreen).

| Livello | Obiettivo | Velocità iniziale | Aumento | Limite |
|---|---:|---:|---:|---:|
| Riscaldamento | 12 | 235 | 4,5% | 390 |
| Semifinale | 20 | 295 | 2,7% | 490 |
| Finale | 30 | 365 | 2,2% | 610 |

Le velocità sono in unità virtuali al secondo e provvisorie fino al collaudo con i giocatori.

## Persistenza e integrazione
Il prototipo usa localStorage (chiave `lumi-rudy:wimbledon-pong:test:v3`) per livelli completati e audio, se disponibile. Non salva il numero parziale di palleggi. Non contiene accessi, credenziali, Firebase o chiamate di rete.

Al completamento di ciascun livello emette su `window` l'evento `lumi-rudy:pong-progress`, con `detail: { completed, missionComplete, mode: 'prototype' }`. L'evento è soltanto un punto di integrazione locale, non una verifica di autorizzazione o una prova affidabile di completamento. Il portale dovrà gestire accessi, giorno di sblocco, modalità genitore e registrazione della missione con le proprie regole. Non considerare i progressi del prototipo come progressi ufficiali.

## Verifiche
Sintassi JavaScript, riferimenti HTML, interfaccia in Chromium con viewport 1024×768 e touch emulato (campo 79% della larghezza dell'arena), conto alla rovescia, pausa/ripresa, movimento simultaneo tramite eventi puntatore sintetici, passaggio 12/20/30 e azzeramento del solo livello corrente: verificati. Le transizioni sono state testate con una copia strumentata, non con una partita manuale completa. Nessun errore JavaScript durante il test. La navigazione ai file/URL di prova è bloccata nell'ambiente di verifica: la persistenza reale tra ricaricamenti non è stata verificata. Restano da verificare Safari/iPad reali, fullscreen, audio e bilanciamento della difficoltà.

## Collaudo online
La copia `wimbledon-pong-test.html` è collegata solo dal portale genitore. Il salvataggio è locale, con chiave dedicata ai test; nessuna scrittura Firebase. GitHub Pages è pubblico: il collegamento non costituisce autenticazione.

## v3.1 — Campo da tennis
Collaudo iPad del prototipo 3.0 confermato dal genitore il 3 dicembre. Nuova tracciatura con corridoi del doppio, linee del singolare, linee e quattro rettangoli di servizio, segni centrali di fondo e rete continua. Le posizioni delle righe sono proporzionali alle misure del tennis all’interno del rettangolo Pong; il rapporto d'aspetto del campo virtuale resta quello precedente. Verificato che lo script fuori dalla funzione di disegno sia invariato: stessa fisica, input, livelli e chiave localStorage. Resta il collaudo visivo della 3.1 su iPad.

### Palleggi ripetitivi (v256)
La missione, l’allenamento e la pagina di collaudo usano lo stesso controllo. Se le racchette restano ferme e la palla torna nella stessa zona, al primo rimbalzo ripetuto l’angolo varia di poco, a velocità invariata. Il resto dei colpi e gli obiettivi 12/20/30 non cambiano. Per prove in locale, aprire la pagina tramite un server HTTP statico. Test: `node --test pong-rally.test.mjs`.

### Torneo degli Elfi (v258)
Dal Laboratorio Agenti, aprire **New York Pong** e scegliere **Torneo degli Elfi**. La missione originale e l’allenamento cooperativo (12/20/30 palleggi) restano invariati. Nel torneo i due agenti si sfidano: quarti a 3, semifinale a 5 con racchette più corte, finale a 7 con due punti di vantaggio e pallina che accelera durante lo scambio. Al vincitore della finale spetta la Coppa di Natale, senza effetti su missioni o tesori.

Non ci sono comando di pausa né tasti P/Esc per sospendere il torneo. Fra due punti il servizio riparte automaticamente. Uscire, mettere l’app in background o ruotare il dispositivo in verticale interrompe la partita in corso: si riparte dallo stesso turno sullo 0–0. I turni conclusi e il vincitore sono salvati sul dispositivo, separati dai progressi della missione, dell’allenamento e della modalità anteprima. È possibile azzerare solo il torneo dal suo menu.

Test: `node --test pong-tournament.test.mjs pong-rally.test.mjs pong-integration.test.mjs`.
