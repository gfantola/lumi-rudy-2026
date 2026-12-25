## Il consiglio dei peluche e la cartolina di Kyoto (v2.62)

Il 20 dicembre, nuova cartolina illustrata e messaggio sulla riunione notturna dei peluche davanti alla finestra. Partenza la sera del 20, arrivo a Kyoto il 21 e ritorno il 23 invariati; nessuna missione aggiunta. Il P.S. della cartolina di Kyoto del 21 dicembre racconta il ritrovamento della chiave dello Spartito segretissimo n. 01 nella vecchia valigia, senza svelare la melodia né cambiare la missione del 23. Il P.S. è in un paragrafo separato; l’anteprima genitore e il portale puntano alla stessa revisione.

## Nuova cartolina delle liane (v2.53)

Aggiornata l’illustrazione del 19 dicembre: il bagno diventa una foresta di carta igienica. Testi e calendario invariati.

## Nuova cartolina Polaroid (v2.52)

Aggiornata l’illustrazione del 18 dicembre con Lumi e Rudy nello stile della serie; messaggio e missioni invariati.

## Operazione Liane (v2.51)

Sabato 19 dicembre la cartolina racconta la marachella delle liane di carta igienica. L’illustrazione riprende la disposizione del bagno senza pubblicare la foto originale. Nessuno sblocco o viaggio cambia: partenza la notte 20–21 e rientro il 23.

## Operazione Polaroid e partenza posticipata (v2.50)

Il 18 dicembre introduce due Polaroid da lasciare a casa e una cartolina illustrata originale (nessuna foto dei bambini viene caricata). Il Labirinto dei biscotti resta alle 14:00 e non richiede preparativi. Gli elfi restano alla base fino al 20; arrivano a Kyoto il 21, insieme alla prova delle lanterne. Betlemme il 22 e rientro alla base il 23 restano invariati.

## Due penne da agenti (v2.49)

Il messaggio e la cartolina del 17 dicembre uniscono il regalo a casa (due penne con le teste degli elfi) alla mini missione **La borsa delle racchette**. Il regalo non è necessario al gioco: alle 14:00 ora italiana si apre la tasca sullo schermo per ottenere il frammento D. Gli sblocchi e i progressi delle altre missioni non cambiano.

## La busta in tribuna (v2.48)

Il messaggio del 16 dicembre collega la busta dorata nella cartolina al primo indizio di **Mistero in tribuna**. Gli indizi compaiono uno per volta sopra la griglia, con indicazioni più chiare sulle file. Cartolina, soluzioni, calendario e progressi sono invariati.

## Una partenza a sorpresa (v2.47)

Nel messaggio del 14 dicembre Babbo Natale affida a Lumi e Rudy una missione improvvisa a New York. Cartolina, calendario e sfida di tennis del 15 invariati.

# Elf Mission Control — Lumi & Rudy · Natale 2026

Versione della centrale: **2.48**. Portale genitore: **2.28**. Progetto familiare, statico e senza backend proprietario.

## Tennis di mezzanotte (v2.46)

Il 13 dicembre Lumi e Rudy raccontano la partita notturna davanti al camino. Nuova cartolina, giorno di riposo senza nuova missione e progressi invariati.

## L’indizio degli scaffali (v2.45)

La cartolina della riabilitazione del 12 dicembre nasconde due oggetti sullo stesso ripiano. Il testo invita a cercarli senza nominarli. Nella mini missione **Il magazzino di Babbo Natale** i sei scaffali sono diversi da quelli della foto: solo uno ha entrambi gli oggetti; due scelte hanno un solo oggetto corretto. La cartolina si può riaprire e ingrandire dalla prova. Il Memory conserva il frammento e consegna una scheda con il metodo, non la soluzione. Sblocco del 12 dicembre alle 14 (Roma), progressi, Tetris e Arcade invariati.

## Bricks nell’Arcade (v2.44)

Dopo **Muro di ghiaccio**, aprire **Laboratorio agenti → Arcade → Bricks**. I primi cinque livelli non cambiano. I livelli 6–15 compaiono dal 9 dicembre 2026 alle 14:00 (ora di Roma), senza annuncio o notifica. Prima dell’orario la galleria e il contatore mostrano solo i cinque originali. Dal 6 al 15 si sbloccano dieci disegni: Abete, Pacco, Fiocco, Cappello, Pinguino, Bastoncino, Renna, Trenino, Castello e Stella. La galleria mostra il disegno e la difficoltà prima di giocare. Dopo il livello 5, il 6 è già disponibile se i primi cinque erano stati completati su quel browser.

I blocchi con due tacche richiedono due colpi; al primo si crepano. La racchetta si muove trascinando sul campo, con i pulsanti o con le frecce. La sfera si rilancia senza perdere i blocchi demoliti. Il percorso della missione, la ricompensa musicale e gli altri giochi non cambiano. I progressi restano salvati nel browser; l’anteprima genitore usa un salvataggio separato.

Controlli automatici: `node --test mini-missioni/bricks.test.mjs`.

## Architettura

| Componente | Servizio |
| --- | --- |
| Centrale operativa e interfaccia genitore | GitHub Pages |
| Accesso alla corrispondenza | Firebase Authentication (email/password) |
| Messaggi e conferme di lettura | Cloud Firestore, raccolta `messages` |
| Materiali da stampare | Google Drive, cartella privata del genitore |

- Centrale: https://gfantola.github.io/lumi-rudy-2026/
- Portale genitore: https://gfantola.github.io/lumi-rudy-2026/genitore.html

Il portale genitore non è linkato dalla centrale. GitHub Pages è pubblico: i blocchi di calendario, i codici scenografici e la visibilità dell'interfaccia **non costituiscono controllo di accesso**. Firebase e Google Drive applicano i rispettivi permessi sui dati privati. Non pubblicare nel repository PDF, kit genitori, password, token o chiavi di servizio. La configurazione web Firebase è pubblica per natura; le regole del database sono indispensabili.

## Pubblicazione e aggiornamenti

1. Repository pubblico `gfantola/lumi-rudy-2026`, branch `main`, radice `/`.
2. In Settings → Pages → Build and deployment usare Deploy from a branch, `main`, `/(root)`.
3. Per aggiornare, estrarre il pacchetto della versione e sostituire nella radice soltanto i file indicati. Non caricare lo ZIP.
4. Attendere la pubblicazione di Pages e ricaricare il sito. Il QR esistente e l'indirizzo rimangono invariati.
5. Su iPad, da Safari: Condividi → Aggiungi alla schermata Home. Le funzioni Firebase e Drive richiedono Internet.

## File principali

| File | Funzione |
| --- | --- |
| `index.html` | Centrale operativa, layout, calendario |
| `messaggi.js` | Comunicazioni giornaliere e metadati delle missioni |
| `app.js` | Accesso congiunto, calendario, registro tesori, minigiochi e anteprima |
| `tracker.js` | Elf Tracker e rotte scenografiche |
| `posta.js`, `posta.css` | Corrispondenza reale e autenticazione |
| `genitore.html`, `genitore.js`, `genitore.css` | Portale genitore e navigazione |
| `materiali.js` | Collegamenti privati Drive, visibili nel portale dopo autenticazione |
| `assets/` e risorse grafiche | Immagini e icone del sito |

## Calendario e missioni

I due agenti inseriscono insieme i codici delle tessere. L'accesso giornaliero viene rinnovato secondo l'ora di Roma; il passato resta consultabile, il futuro è bloccato dall'interfaccia. I giorni senza comunicazioni mostrano uno stato di attesa. I codici delle tessere non sono le credenziali Firebase.

Per aggiungere una giornata, modificare `messaggi.js` con una chiave numerica da 1 a 24 e i campi `place`, `title`, `headline`, `text`, `emoji`. A seconda del messaggio sono disponibili `effect`, `image`, `imageAlt`, `treasure`, `coords`, `locationName`. Per un nuovo minigioco o una nuova dinamica dei tesori occorre aggiornare anche `app.js` e, se necessario, il tracker. Per più comunicazioni nello stesso giorno, aggiungere `communications: [{headline, text}, ...]` al giorno: il messaggio originale resta il primo, le frecce e il gesto laterale scorrono gli altri senza alterare mappa, immagine o missione. Non modificare la logica della posta per aggiungere una comunicazione narrativa.

Sono implementati i messaggi fino al 12 dicembre; dal 13 al 24 le attività restano da sviluppare. Il registro segue tre tesori (`melodie`, `intesa`, `meraviglia`). Il pianoforte magico prevede inserimento di 17 note, riproduzione della sequenza inserita e verifica conclusiva con animazione. Il tracker usa cartografia Natural Earth (pubblico dominio), coordinate indicative, rotte scenografiche. Per nuove destinazioni usare `coords: [longitudine, latitudine]` e `locationName`, oppure registrare il luogo in `TRACKER_PLACES` in `tracker.js`.

## Posta del Polo Nord

La posta è reale, distinta dai messaggi narrativi. I due account autorizzati sono quelli degli agenti e degli elfi. Il genitore configura il dispositivo dei bambini la prima volta con la password Firebase degli agenti; il dispositivo conserva la sessione quando supportato dal browser. Il genitore accede con la propria password nell'area riservata. Le sessioni dei due ruoli usano app Firebase distinte; quella del genitore è di sessione.

Configurazione: Firebase Authentication con email/password abilitato, due account con UID autorizzati, Firestore Standard in modalità produzione e dominio `gfantola.github.io` autorizzato. Le regole di `messages` devono consentire lettura e creazione soltanto ai due UID previsti, imporre mittente autenticato e destinatario corretto, consentire al solo destinatario la conferma di lettura e impedire modifiche ai testi. La cancellazione è consentita soltanto all’account elfi dopo la configurazione mirata descritta sotto. Tutte le altre raccolte devono restare negate salvo necessità esplicite. Non allentare le regole per risolvere problemi di accesso.

## Portale genitore

Tre schede: **Posta**, **Anteprima**, **Materiali**. L'anteprima simula una giornata senza inviare posta reale e separa i progressi di prova da quelli degli agenti. Anche l'URL `index.html?anteprima` è uno strumento di prova, non un'area di sicurezza. La scheda Materiali si sblocca dopo il login Firebase degli elfi; l'accesso effettivo ai documenti è verificato da Google Drive, con login Google personale se necessario.

## Materiali stampabili (v2.14)

I PDF singoli sono conservati in una cartella Drive privata, non pubblicati su GitHub e non salvati in Firestore. I dieci documenti iniziali sono disponibili nella cartella e tramite collegamenti rapidi per data. La cartella è l'archivio completo: i nuovi PDF compaiono subito al suo interno, senza aggiornare il sito. I collegamenti rapidi sono statici; per aggiungerne altri aggiornare `materiali.js` usando l'ID del file Drive, con etichette neutre per non anticipare le sorprese nel codice pubblico.

Per sostituire un PDF, aggiornare i byte del file Drive esistente mantenendone l'ID. Per aggiungerne uno, caricarlo nella cartella privata, nominando il file con il giorno iniziale (`DD_...pdf`). Non creare link pubblici o modificare la condivisione a “chiunque abbia il link”. Il genitore può stampare dalla visualizzazione PDF di Drive o dal menu Condividi/Stampa su iPad. I documenti mantengono il proprio formato di pagina.

La raccolta sperimentale `parentPrints` della v2.13 non è più utilizzata: non occorre aggiungerne le regole, non serve Firebase Storage e non è richiesto un nuovo servizio a pagamento. Se tali regole erano già state pubblicate, si può rimuovere soltanto quel blocco dopo aver verificato che nessun materiale debba essere recuperato. Non cambiare le regole di `messages` salvo la specifica eccezione di cancellazione v2.15 descritta sotto.

## Test dopo ogni aggiornamento

- Accesso degli agenti e calendario del giorno; controllo dei giorni futuri.
- Anteprima di una giornata e ritorno alla posta senza perdere la sessione.
- Invio, risposta e stato di lettura con i due account reali.
- Materiali: accesso bloccato prima del login e dopo il logout Firebase; apertura della cartella e dei PDF con l'account Google autorizzato.
- Verificare che un account Google non autorizzato non possa aprire i documenti privati.

## Cronologia sintetica

- v2.2–2.3: ottimizzazione iPad e accesso congiunto.
- v2.4–2.8: prima missione, pianoforte magico, registro tesori.
- v2.9–2.10: comunicazioni fino al 12 dicembre.
- v2.11: Posta del Polo Nord con Firebase.
- v2.12: portale genitore con posta e anteprima.
- v2.13: scheda materiali, archivio Firestore sperimentale.
- v2.14: archivio privato Drive, collegamenti rapidi, README aggiornato. Nessuna modifica alle missioni o alla posta.

## Posta v2.15 — configurazione Firebase e collaudo

L’invio è abilitato nella data reale italiana quando `ELF_DAYS` indica una destinazione diversa dalla base (3–5 e 9 dicembre per il calendario attuale). L’archivio e l’accesso persistente rimangono disponibili. L’anteprima non invia posta. Il blocco calendario è narrativo, non una regola di sicurezza del server. Il genitore può forzare l’invio in modalità test condivisa; disattivarla al termine.

Per rendere operative eliminazione e modalità test, in Firebase Console → Firestore Database → Regole, conservare le regole esistenti di lettura, creazione e modifica. All’interno del blocco esistente `match /messages/{...}` aggiungere una sola eccezione per l’UID degli elfi, senza modificare gli altri permessi:

```firestore
allow delete: if request.auth != null && request.auth.uid == 'eNvnYIaWF7S0CFGw4NeWsiQbCQm1' && (resource.data.sender == request.auth.uid || resource.data.recipient == request.auth.uid);
```

All’interno di `match /databases/{database}/documents` aggiungere questo blocco separato (non nella raccolta messages):

```firestore
match /mailSettings/control {
  allow read: if request.auth != null && request.auth.uid in ['xtlu9MwDJgeptMA771yruCdIQGU2', 'eNvnYIaWF7S0CFGw4NeWsiQbCQm1'];
  allow create, update: if request.auth != null && request.auth.uid == 'eNvnYIaWF7S0CFGw4NeWsiQbCQm1' && request.resource.data.keys().hasOnly(['testMode']) && request.resource.data.testMode is bool;
  allow delete: if false;
}
```

Pubblicare le regole e verificare con i due account. Il pulsante Elimina messaggio richiede conferma ed elimina il documento condiviso; non eseguire cancellazioni massive. Eliminare soltanto i messaggi riconosciuti come test e disattivare la modalità test. Non pubblicare password o credenziali di servizio.

Avvisi: il contatore interno segue i messaggi non letti; il pulsante Attiva avvisi abilita un breve suono per nuovi messaggi durante l’uso dell’app (dopo interazione). Il bollino Home usa la Badging API quando disponibile e autorizzata; non è una notifica push e non si aggiorna ad app chiusa. Nessun servizio a pagamento attivato. Web Push in background richiede un componente di invio separato e resta da implementare. Verificare su iPad reale, anche dopo logout/riapertura.

- v2.15: bacheca giornaliera multipla, comunicazione riservata del 3 dicembre, posta durante le trasferte, archivio, comandi genitore e avvisi locali. Regole Firebase da pubblicare separatamente.

Correzione v2.15: l’anteprima genitore carica la centrale con un parametro anti-cache e mostra la versione effettivamente caricata e il numero di comunicazioni, quando multiplo.

Test del 2 dicembre 2026: invio abilitato eccezionalmente per l’intera giornata italiana, su entrambe le caselle. Dal 3 dicembre torna automaticamente il calendario delle trasferte (3–5 dicembre operativi, 6–8 sospesi). Gli avvisi sonori sono predisposti per l’attivazione automatica alla prima interazione reale; il bollino Home richiede l’autorizzazione del sistema, richiesta quando supportata. Non si tratta di push ad app chiusa. Nessuna modifica alle regole Firebase.

Fine collaudo del 2 dicembre: invio nuovamente sospeso alla base, eccezione rimossa; avvisi automatici invariati. Comandi genitore per cancellazione e modalità test non esposti, nessuna nuova regola Firebase necessaria. Per ripulire le prove, eliminare esclusivamente la raccolta `messages` dalla console Firestore; non toccare Authentication o altre raccolte. La raccolta si ricrea al primo invio autorizzato.


## v2.16 — Collaudo Wimbledon Pong
Dal solo portale genitore, pulsante **Test Wimbledon Pong**: apre il prototipo 3.0 in una pagina separata. Il test usa `lumi-rudy:wimbledon-pong:test:v3` in localStorage e non comunica con Firebase. Nessuna modifica alla centrale, calendario, posta o notifiche. La pagina è pubblica come il resto di GitHub Pages, ma non è linkata dalla centrale degli agenti. Vedi `README-pong.md`.


## v2.17 — Area genitore
Nuovo indirizzo del portale: `genitore.html`. Il precedente indirizzo rimane disponibile per compatibilità. Nessuna modifica alle funzionalità.


## Mini missioni — fase 1, ramo di sviluppo

Questa base non è ancora integrata nella centrale o nel portale genitore. Versioni pubblicate, posta, tre tesori, missioni speciali e prototipo Pong invariati.

### Organizzazione

- Le tre missioni speciali restano nel calendario e mantengono il proprio registro dei tesori.
- Le mini missioni sono aggiuntive, non obbligatoriamente quotidiane, con data e ora di Roma configurabili (default previsto 14:00 nell'editor). Una missione già disponibile resta recuperabile nei giorni successivi.
- Una missione ha un ID stabile, titolo, descrizione, tipo di gioco, data di attivazione, flag di abilitazione e prerequisiti. Gli indizi si raccolgono in un archivio separato dai tre tesori.
- Le missioni concatenate sono dipendenze fra missioni, non un terzo contenitore nell'interfaccia. Uno spartito può richiedere più frammenti, senza rivelarne preventivamente l'uso o il contenuto.
- Gli agenti condividono un unico progresso; l'anteprima genitore non produce progressi reali né notifiche.

### Motore

`mini-missioni/engine.mjs`: validazione del catalogo, controllo temporale e prerequisiti, stati hidden/locked/available/completed, registro dei moduli gioco. I moduli restituiscono una funzione di pulizia (eventi, timer, audio, animazioni) e notificano il completamento al massimo una volta per sessione. Le date del Natale 2026 usano offset +01:00, evitando ambiguità fra dispositivi.

`mini-missioni/engine.test.mjs`: test deterministici, eseguibili con `node mini-missioni/engine.test.mjs`. Nessuna dipendenza esterna. La logica degli stessi 14 test è stata eseguita prima dei commit; l'esecuzione Node dal checkout e i test Safari/iPad restano da fare.

### Integrazione prevista (non ancora attiva)

| Componente | Responsabilità |
| --- | --- |
| Catalogo pubblico agli agenti autorizzati | Solo metadati delle missioni effettivamente pubblicate, niente soluzioni |
| Pianificazione genitore | Bozze, date, difficoltà e pubblicazione, riservate agli elfi |
| Motore e registro | Regole di disponibilità e ciclo di vita dei giochi |
| Moduli giochi | Bricks, Memory, eventuali arcade, spartiti; indipendenti fra loro |
| Progresso | Stato persistente condiviso dei due agenti; completamenti idempotenti |
| Premi e archivio | Messaggi, immagini, codici, frammenti musicali; separati dai metadati |
| Anteprima | Dati e progressi isolati; nessun invio o scrittura reale |

Per Firebase, riusare i due account esistenti senza modificare le regole della posta. Definire e verificare regole dedicate: solo gli elfi scrivono pianificazione e premi; gli agenti possono leggere esclusivamente i documenti autorizzati dal server (con orario server e prerequisiti, usando query compatibili con le regole). I progressi scritti dal client sono sufficienti per la dinamica familiare, ma non dimostrano che un gioco sia stato realmente superato: per verifica anti-manomissione servirebbe un backend affidabile. Non mettere chiavi, immagini segrete o soluzioni nei file pubblici di GitHub Pages; non confondere occultamento UI e autorizzazione. Non attivare raccolte o regole permissive per anticipare l'integrazione.

### Sequenza di implementazione

1. Motore indipendente e contratto dei moduli (questa fase).
2. Adattatore Firebase, regole mirate, Area Genitore e sezione agenti; prova di attivazione programmata e anteprima isolata con entrambi gli account.
3. Bricks come primo modulo completo, con premio recuperabile anche dopo ricarica.
4. Memory (20 carte, poi variante 30), archivio indizi e test iPad.
5. Spartiti a battute riordinabili, chiavi parziali e collegamento con lo spartito segretissimo.
6. Ulteriori giochi soltanto dopo collaudo del flusso comune.

Non collegare i moduli alla centrale prima dell'integrazione e del collaudo. È consentito pubblicare soltanto un laboratorio separato, con dati fittizi, senza collegamenti dalla centrale. Aggiornare le versioni visibili quando le funzionalità raggiungono il sito effettivo.


## Laboratorio mini missioni v0.1

`mini-missioni/lab.html` è il collaudo autonomo per desktop/iPad. Usa date simulate di dicembre (Roma) e lo storage locale separato `lumi-rudy:mini-missioni:lab:v01`. Nessun collegamento Firebase, nessuna scrittura nei progressi ufficiali, nessuna soluzione reale. Il laboratorio può essere raggiunto direttamente via Pages quando pubblicato; non è linkato dalla centrale.

- Bricks: 32 blocchi, controllo con tocco/trascinamento, pulsanti o frecce della tastiera; rilancio illimitato conservando i blocchi liberati durante la sessione. La variante da 40 blocchi è configurabile.
- Memory: 20 carte (10 coppie), variante 30 supportata; simboli natalizi provvisori. Nessun limite ai tentativi.
- Prova di catena: 5 dicembre ore 14 Bricks → frammento A; 6 dicembre ore 14 Memory → frammento B; dal 7 dicembre ore 14, entrambi necessari per la chiave di quattro simboli. Non è il calendario ufficiale.
- Verificare che alle 13:59 il gioco non appaia, alle 14:00 compaia, dopo il completamento il premio resti nell'archivio anche ricaricando e la chiave sia bloccata senza entrambi i frammenti. Verificare anche la rotazione dell'iPad, il controllo touch e l'uscita dal gioco. L'azzeramento cancella solo la prova locale. Un gioco interrotto prima del completamento riparte dall'inizio.
- Cinque controlli logici sulle funzioni pure di Bricks e Memory eseguiti durante lo sviluppo; nessun test reale di interfaccia Safari/desktop ancora eseguito.

### Percorsi narrativi da configurare

Percorso musicale: Bricks, Memory, Pac-Man e Tetris possono consegnare frammenti numerati della chiave di riordinamento delle battute. Le ricompense e la sequenza finale saranno dati privati, non file pubblici. Percorso avventure: immagini, puzzle, indizi geografici e messaggi. Non tutte le missioni devono essere concatenate; non bloccare le comunicazioni quotidiane e le tre missioni speciali se manca una mini missione. Nessuna sparatoria o combattimento; Space Invaders escluso. Difficoltà progressiva, recupero senza penalità definitive, collaborazione tra agenti. Pac-Man e Tetris restano da sviluppare.

Integrazione ufficiale con Firebase e gestione genitore ancora da implementare. Il laboratorio non costituisce un controllo di sicurezza.

## v2.18 — Wimbledon Pong 3.1
Aggiornato solo il campo grafico del prototipo test, con corridoi del doppio, rete e rettangoli di servizio. Il link dell'Area Genitore usa il nuovo parametro anti-cache. Nessuna modifica alla centrale ufficiale, alla posta, alle missioni, a Firebase, alle regole o ai progressi locali di Pong. Il genitore ha confermato la giocabilità della 3.0 su iPad; la nuova grafica resta da verificare visivamente sul dispositivo.


## v2.19 — Laboratorio degli agenti e Tastiera delle Melodie
Dopo la soluzione effettiva dello spartito di Vienna (dal 4 dicembre), la squadra acquisisce uno strumento permanente nel Centro di Controllo, separato dal pianoforte-enigma e dai tre tesori. Il Campanello delle Melodie conserva la funzione narrativa. L'apertura dello scrigno annuncia anche il dono della tastiera. Il Laboratorio non è mostrato prima dello sblocco; nessun archivio individuale o nuovo login.
- `agent-lab.js`, `agent-lab.css`: tastiera sintetizzata polifonica Do3–Do6 (37 tasti inclusi gli estremi), modalità a due ottave Do3–Do5 (25 tasti), multitouch, etichette facoltative, registrazione e riascolto della sessione. Dialog a schermo intero, ottimizzato per orientamento orizzontale. La registrazione resta in memoria durante la pagina, non è ancora esportabile né persistente.
- Lo sblocco usa la scoperta `melodie` registrata dal pianoforte esistente. Le chiavi di prova e reali rimangono separate; il progresso è locale al dispositivo, non sincronizzato Firebase. Nessuna modifica alle regole, alla posta, alle tessere o alla fisica dei giochi.
- Test richiesti: anteprima del 3 (laboratorio assente), 4 prima e dopo lo spartito, ritorno ai giorni precedenti, chiusura/riapertura della tastiera, multitouch simultaneo su iPad, cambio ottave, registrazione, riascolto, ricarica e nuovo accesso; verificare isolamento dell'anteprima.
- I giochi futuri compariranno nel Laboratorio soltanto dopo acquisizione; modalità libera separata da quella missione. Nessuna mini missione attivata in questa versione.

### Linea narrativa concordata
Due agenti, due codici personali complementari, un unico Centro di Controllo, progressi e archivio condivisi. La morale si scopre mediante ruoli complementari e aiuto reciproco, non tramite classifiche o documenti personali. Vienna: ascoltarsi; Pong: coordinarsi; enigmi: fidarsi; malattia degli elfi: prendersi cura; Betlemme: donare. Il significato dei codici va lasciato emergere gradualmente, senza rivelarlo oggi. Le mini missioni possono sbloccare strumenti, documenti o indizi; non tutte devono restituire frammenti dello spartito. Nessuna violenza. Date successive da concordare e premi reali da conservare privatamente, non nel repository pubblico.


## v2.20 — Prima concatenazione ufficiale
La struttura definitiva distingue tesori, strumenti, mini missioni e archivio comune. Il pianoforte di Vienna del 4 dicembre resta quello a una ottava, invariato. Il suo completamento sblocca la Tastiera delle Melodie.
- 5 dicembre ore 14:00 (Roma): Muro di ghiaccio, modulo Bricks esistente (32 blocchi, rilanci illimitati, alternanza suggerita dei giocatori). Dopo il completamento: chiave musicale nell'Archivio indizi e Bricks in modalità libera nel Laboratorio. Nessuna alterazione ai tre tesori.
- 7 dicembre ore 14:00 (Roma): Il mistero del maestro Rudy. Richiede la chiave e la tastiera già conquistata a Vienna. Quattro frammenti di due battute da ordinare toccandoli; otto battute della melodia tradizionale di pubblico dominio, 25 note. Si utilizza la stessa tastiera del Laboratorio in modalità missione, con le note stampate sul pentagramma ma nomi dei tasti disattivati. La verifica riguarda l'ordine delle altezze, non il tempo di esecuzione. Premio: messaggio decifrato sulla collaborazione. Aggiornato il messaggio quotidiano del 7.
- Le mini missioni restano recuperabili nei giorni successivi. Non condizionano le comunicazioni del calendario né il recupero dei tre tesori.
- `mini-missioni/official.mjs`, `official.css`: controller delle attività, archivio e collegamento al registro comune dei giochi. `agent-lab.js`: modalità libera/missione, stesso strumento.
- Area Genitore: simulazione di data e ora, default 14:00. Azzeramento delle sole mini missioni di anteprima dal pannello di anteprima nella centrale. Il progresso di Vienna si prova separatamente. La modalità prova non usa la posta reale.
- Persistenza attuale: localStorage condiviso tra i due agenti sul medesimo dispositivo, chiave `elf-mini-missions-v1:real`; anteprima `elf-mini-missions-v1:preview`. Non ancora sincronizzato fra dispositivi con Firebase. Nessuna nuova regola Firebase o modifica alla posta. Chiavi musicali e soluzioni nel codice pubblico sono occultate nell'interfaccia, non protette da autorizzazioni server; non usare questo meccanismo per segreti reali. Eventuale migrazione a Firestore privato prima di pubblicare indizi riservati.
- Controlli svolti: compilazione sintattica dei sette file JavaScript coinvolti, nove verifiche logiche su orari, prerequisiti, recuperabilità, struttura musicale e tessitura. Restano da verificare pubblicazione Pages, browser e touch/audio su iPad.
- Prossimo incremento: collaudo del percorso 4→5→7, poi Memory del 9 e successiva evoluzione della gestione dei progressi.

## v2.21 — Memory e progressione del gioco libero
- 9 dicembre, ore 14:00 Roma: Memory con 20 carte (10 coppie), simboli natalizi e indicatore del turno alternato M/C. Premio condiviso: scheda del magazzino da usare con la cartolina del 12 dicembre per l’enigma prima di Tetris. Il Memory si sblocca nel Laboratorio dopo il completamento della missione. Non richiede Bricks o Vienna.
- Modalità libera (configurazione iniziale): cinque livelli per Bricks e Memory. Bricks passa da 32 a 48 blocchi, velocità 1–1,50 e racchetta 116–76 unità; Memory 20, 24, 30 carte e tempo di visione delle coppie errate da 1000 a 550 ms. Livelli sbloccati in sequenza, rigiocabili. Nessuna classifica personale né limite definitivo di tentativi. I progressi si salvano separatamente da quelli narrativi, in localStorage (elf-free-levels-v1:real / preview). La missione Bricks del 5 e lo spartito del 7 mantengono le regole precedenti. L'azzeramento delle mini missioni di anteprima azzera anche i livelli di prova.
- free-levels.mjs contiene configurazione e transizioni riutilizzabili per i futuri arcade. Tetris e Pac-Man non ancora implementati. Memory usa simboli provvisori, non fotografie personalizzate.
- Finale musicale (proposta progettuale, non implementato): 16 battute, otto frammenti di due battute; alcuni guadagnati nelle mini missioni, alcuni bonus in gioco libero, altri regalati dagli elfi. Il 23/24 gli eventuali frammenti mancanti vengono consegnati, senza penalizzare i bambini. Risoluzione a sezioni per rendere l'esecuzione più accessibile; nessuna modifica allo spartito del 7. Melodia, date precise, distribuzione dei frammenti e modalità finale da consolidare.
- Test: sei verifiche della progressione libera, sintassi dei moduli; collaudo browser/iPad e pubblicazione Pages da verificare. Nessun aggiornamento Firebase.

## v2.22 — Tetris cooperativo
12 dicembre, ore 14:00 Roma, dopo il completamento di Memory. Cinque righe da completare; un agente sposta, l'altro ruota e posa. Scambio dei ruoli ogni cinque pezzi. Se il campo si riempie, si può riordinare conservando le righe completate. Premio: documento musicale Omega, due battute originali per il finale. Gioco libero: cinque livelli con 5, 7, 9, 12, 15 righe e intervalli di caduta 850, 720, 600, 480, 360 ms. Progressi locali separati dalla storia. Otto verifiche del motore superate; collaudo visivo, iPad e pubblicazione Pages da verificare. Nessuna modifica Firebase. Composizione finale e bonus ancora da implementare.

## v2.23 — Calendario fino alla vigilia e missioni speciali
13–24 dicembre programmati. New York 14–16, rientro 17; Kyoto 20–21, Betlemme 22, rientro 23. Il tracker supporta entrambe le destinazioni; la posta continua a seguire la presenza fuori base senza modificare Firebase. Missione speciale 02 il 15: New York Pong (12/20/30 palleggi, campo e comandi del prototipo già collaudato dal genitore). File separato dal test, progressi reali, anteprima e allenamento libero separati. Sfera acquisita al completamento effettivo, non alla sola data. Missione speciale 03 il 21: tre percorsi di lanterne da memorizzare e ricostruire guidandosi a voce, con scambio dei ruoli. Stella acquisita al completamento. Entrambe recuperabili dai rispettivi giorni. Reset specifico in anteprima. Le lettere dal 13 al 24 sono una prima stesura; Pac-Man, altri indizi, puzzle e composizione finale restano da realizzare. Nessuna modifica alle prime dodici giornate o al prototipo Pong. Controlli sintattici effettuati; integrazione iframe, browser, touch e pubblicazione Pages da collaudare.

## v2.24 — Labirinto dei biscotti
18 dicembre ore 14:00 Roma: Pac-Man natalizio, labirinto originale 15×15 con 109 biscotti, quattro stelle magiche e due pupazzi nella missione. Le stelle consentono di attraversare temporaneamente i pupazzi; dopo un incontro si riparte senza perdere quanto raccolto. Comandi touch, swipe e frecce. Un agente guida, l’altro suggerisce la strada; cambio ruolo con pausa. Premio: frammento Δ, due battute originali visibili nell’archivio condiviso. Dopo la missione cinque livelli liberi, da uno a quattro pupazzi, velocità crescente e progressi separati. Nessun combattimento, nessuna perdita definitiva. Verifiche pure: dimensioni, raggiungibilità di tutte le caselle, quattro stelle, pareti, raccolta, protezione, ripartenza e vittoria. Resta il collaudo browser/iPad e la verifica Pages. Nessun cambiamento Firebase. Frammenti bonus e finale non ancora implementati.

## v2.25 — Interfaccia della sala controllo
Mini missioni operative a quadrotti, solo dopo l'orario previsto e fino al completamento. Quelle in attesa mostrano i prerequisiti; quelle concluse non restano duplicate nella bacheca. Laboratorio a quadrotti illustrati con contatore degli strumenti e pallini dei livelli realmente superati in modalità libera. Archivio a schede color carta, con anteprima e apertura del documento completo. Ordine: tracker, tesori, registro, mini missioni, laboratorio, archivio; calendario e comunicazioni conservati. Layout responsivo rispetto alla larghezza della sezione. Nuovo operations-dashboard.css; nessuna modifica alle date, alla logica dei giochi, alla posta o alle chiavi di salvataggio. Progressi di Pong libero letti dal suo archivio locale distinto; aggiornamento anche dopo gli eventi di storage. La data sulle schede indica la data programmata della missione, non la data effettiva di completamento. Anteprima e gioco reale restano separati. Collaudo visivo in Safari/iPad e pubblicazione Pages da verificare.

## v2.26 — Menu operativo e planimetria del magazzino
Menu superiore sticky con Posta, Missioni, Laboratorio agenti; una sola sezione visibile. Missioni contiene tracker, tesori, registro, mini missioni e calendario. Laboratorio contiene i giochi acquisiti e l'archivio documentale. Notifiche rosse pulsanti: posta non letta (contatore Firestore esistente), comunicazioni e mini missioni disponibili non ancora consultate, strumenti e documenti acquisiti non ancora consultati. La selezione della relativa sezione azzera le novità di missioni/laboratorio presenti; la posta mantiene le ricevute di lettura originali. Marcatori locali separati per anteprima e realtà; animazione disattivata se richiesta riduzione movimento. Posta reale disattivata in anteprima. Le date, i progressi, le regole dei giochi e Firebase non cambiano. In questa versione storica il Memory consegnava una planimetria con sei scaffali; l’enigma è stato sostituito in v2.45. Tentativi illimitati; modalità libera invariata. Verifica visiva Safari/iPad e distribuzione Pages ancora necessarie.

## v2.27 — Centrale e Missioni separate
Quattro sezioni: Centrale (schermata iniziale, tracker, tesori, registro, calendario e comunicazioni quotidiane), Posta, Missioni (speciali e mini missioni), Laboratorio (giochi liberi, strumenti e documenti). Le missioni speciali del 4, 15 e 21 si aprono dalla loro scheda o dal collegamento nella comunicazione giornaliera; il pianoforte originale e lo scrigno vengono montati solo nell'area Missioni. Le speciali concluse possono essere riviste, le mini completate restano fuori dalla bacheca. Notifiche separate: nuove comunicazioni nella Centrale, nuove prove disponibili in Missioni, nuovi strumenti/documenti nel Laboratorio, messaggi non letti in Posta. Nessuna modifica alle date, ai codici, ai salvataggi o alle regole dei giochi. Collaudo browser/iPad e distribuzione Pages ancora da verificare.


## v2.28 — Otto frammenti per il finale musicale
Lo spartito si apre il 23 dicembre alle 14:00 (Roma) dopo lo sblocco della tastiera di Vienna e la raccolta degli otto frammenti. La chiave del Muro di ghiaccio indica l’ordine. Le due parti si suonano a turno; la verifica riguarda l’ordine delle note. Il titolo e l’ascolto si sbloccano al termine.

I frammenti arrivano con Muro di ghiaccio (5), Cassaforte di Rudy (7), Memory (9), Tetris (12), missione speciale Pong (15), Mistero in tribuna (16), borsa delle racchette (17) e Labirinto dei biscotti (18). Il 6 resta dedicato allo spartito stampato. Il Tetris sblocca nell’archivio anche l’Inno alla gioia, con spartito e ascolto. Archivio e anteprima usano i salvataggi già esistenti.

### v2.41 — La cassaforte di Rudy

Dal decimo tentativo, i simboli nella posizione esatta si illuminano e restano fissi nei tentativi successivi. Nessun limite di tentativi. Apertura il 7 dicembre alle 14:00 (Roma) e premio invariati.

### v2.42 — Premio della cassaforte

La Cassaforte di Rudy sblocca solo il frammento F dello spartito segreto. Il bonus Jingle Bells è rinviato e non è associato a una missione. Il premio bonus del Tetris resta invariato.

### Pac-Man natalizio (v254)
Nel Labirinto dei biscotti e in modalità libera le posizioni restano sulla griglia, ma il disegno si sposta tra le caselle a ogni fotogramma. Quando un pupazzo cattura il giocatore, la partita si ferma per 780 ms: appare «Preso!», il personaggio svanisce e parte un breve suono disattivabile con Audio. I biscotti raccolti non si perdono. Test: `node --test mini-missioni/pacman.test.mjs`.

### Pac-Man su iPad e fine della stella (v255)
Nell’ultimo secondo circa della stella i pupazzi lampeggiano e compare un avviso; con movimento ridotto resta un contorno dorato fisso. Su tablet touch il labirinto è più grande, con tasti direzionali da almeno 60 px sotto e comandi di partita affiancati.

### Kyoto: sequenze senza indizi a vista
Nel Sentiero delle lanterne, ogni sequenza è visibile solo nella fase di osservazione. Dopo «Nascondi il percorso», si resta nella ricostruzione anche se il tentativo non è corretto. La sequenza successiva appare solo dopo aver verificato quella corrente; i ruoli si scambiano a ogni percorso. Tre percorsi, premio, cartolina e sblocco del 21 dicembre invariati. Test: `node --test special-lanterns.test.mjs`.

## v2.63 — Sala Giochi, dal 26 dicembre 2026

Il 26 dicembre, secondo la data di Roma, il Centro di Controllo apre per impostazione predefinita la Sala Giochi agli agenti già autenticati. Fino alla fine del 25 dicembre e nella modalità anteprima genitore l'interfaccia resta quella precedente. Il calendario originale, le cartoline, i messaggi, le missioni e i documenti originali restano consultabili. I replay delle mini missioni non scrivono più lo storico natalizio; la tastiera libera è disponibile dopo la festa. Il vecchio Pong usa un salvataggio separato quando rigiocato dal 26 dicembre. I nuovi arcade non utilizzano Firebase, non caricano dati del diario e non alterano le chiavi dei risultati ufficiali.

- Tetris: 10×20, schermo verticale, difficoltà progressiva ogni 10 righe, colori per livello, lampeggio delle righe, comandi touch/keyboard e record locale.
- Pong: partita a due, 5 difficoltà, racchette progressivamente più corte, penalità reversibili e bonus temporanei; pausa non disponibile durante la competizione.
- Bricks: 20 livelli; Memory, Pac-Man, Cassaforte, Sentiero delle lanterne e Cerca l'intruso: 10 livelli ciascuno, sblocco progressivo. Salvataggi arcade locali e separati dal Natale 2026.
- Il diario rimane sulla pagina principale (tab Diario 2026), le missioni originali nella tab Missioni; i documenti acquisiti rimangono nel rispettivo archivio.

Percorso arcade diretto: `arcade/index.html`. I moduli originali restano disponibili per la storia. Test logici dei motori eseguiti; controllo touch su iPad reale da completare con il genitore.

### v2.64 — Tetris classico NES europeo

La Sala Giochi offre ora le modalità Nintendo A (maratona, livello 0–19 selezionabile, avanzamento indefinito) e B (25 righe a velocità fissa; altezze 0–5, cioè 0/3/5/8/10/12 righe iniziali con buchi). Velocità da tabella PAL a 50 Hz: 36 fotogrammi/casella al livello 0, 1 fotogramma dal 19; livelli e punteggi originali (40/100/300/1200 × livello+1), bonus B, palette ciclica di dieci colori ispirati al classico e cancellazione dal centro verso i bordi con breve evidenza. Rotazione in entrambe le direzioni, pausa e cronometro del tempo attivo. Gli aiuti moderni (anteprima della posizione di caduta e posa rapida) sono facoltativi e hanno record separati; non modificano i record natalizi né il precedente arcade. Riferimenti: [manuale Nintendo NES](https://www.retrogames.cz/manualy/NES/Tetris_%28Nintendo%29_-_NES_-_Manual.pdf) e [disassemblato, tabelle PAL e animazione](https://github.com/CelestialAmber/TetrisNESDisasm/blob/master/main.asm). Non è un emulatore bit per bit: interfaccia e controllo touch sono originali per la web app.


## v2.69 — Sala Giochi e posta dopo Natale
Dal 26 dicembre (mezzanotte, Europe/Rome) la centrale mostra direttamente gli otto giochi; in anteprima genitore con tutte le missioni la vista è accessibile subito. Menu compatto: Sala Giochi, Cartoline, Posta, Missioni. Le cartoline scorrono manualmente o in riproduzione facoltativa; calendario, mappa e missioni originali restano consultabili. I dati di prova dei giochi restano separati. La posta reale è sempre operativa per i due account autorizzati fino a nuova disposizione del genitore (`MAIL_ALWAYS_OPEN` in `posta.js`); il precedente blocco era narrativo, non server-side. Nessuna modifica alle regole Firestore o alle password, posta reale disattivata in anteprima.
