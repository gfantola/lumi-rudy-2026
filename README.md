# Elf Mission Control — Lumi & Rudy · Natale 2026

Versione del portale genitore: **2.14**. La centrale degli agenti resta alla versione 2.12 (contenuti narrativi v2.10). Progetto familiare, statico e senza backend proprietario.

## Architettura

| Componente | Servizio |
| --- | --- |
| Centrale operativa e interfaccia genitore | GitHub Pages |
| Accesso alla corrispondenza | Firebase Authentication (email/password) |
| Messaggi e conferme di lettura | Cloud Firestore, raccolta `messages` |
| Materiali da stampare | Google Drive, cartella privata del genitore |

- Centrale: https://gfantola.github.io/lumi-rudy-2026/
- Portale genitore: https://gfantola.github.io/lumi-rudy-2026/posta-genitore.html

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
| `posta-genitore.html`, `genitore.js`, `genitore.css` | Portale genitore e navigazione |
| `materiali.js` | Collegamenti privati Drive, visibili nel portale dopo autenticazione |
| `assets/` e risorse grafiche | Immagini e icone del sito |

## Calendario e missioni

I due agenti inseriscono insieme i codici delle tessere. L'accesso giornaliero viene rinnovato secondo l'ora di Roma; il passato resta consultabile, il futuro è bloccato dall'interfaccia. I giorni senza comunicazioni mostrano uno stato di attesa. I codici delle tessere non sono le credenziali Firebase.

Per aggiungere una giornata, modificare `messaggi.js` con una chiave numerica da 1 a 24 e i campi `place`, `title`, `headline`, `text`, `emoji`. A seconda del messaggio sono disponibili `effect`, `image`, `imageAlt`, `treasure`, `coords`, `locationName`. Per un nuovo minigioco o una nuova dinamica dei tesori occorre aggiornare anche `app.js` e, se necessario, il tracker. Non modificare la logica della posta per aggiungere una comunicazione narrativa.

Sono implementati i messaggi fino al 12 dicembre; dal 13 al 24 le attività restano da sviluppare. Il registro segue tre tesori (`melodie`, `intesa`, `meraviglia`). Il pianoforte magico prevede inserimento di 17 note, riproduzione della sequenza inserita e verifica conclusiva con animazione. Il tracker usa cartografia Natural Earth (pubblico dominio), coordinate indicative, rotte scenografiche. Per nuove destinazioni usare `coords: [longitudine, latitudine]` e `locationName`, oppure registrare il luogo in `TRACKER_PLACES` in `tracker.js`.

## Posta del Polo Nord

La posta è reale, distinta dai messaggi narrativi. I due account autorizzati sono quelli degli agenti e degli elfi. Il genitore configura il dispositivo dei bambini la prima volta con la password Firebase degli agenti; il dispositivo conserva la sessione quando supportato dal browser. Il genitore accede con la propria password nell'area riservata. Le sessioni dei due ruoli usano app Firebase distinte; quella del genitore è di sessione.

Configurazione: Firebase Authentication con email/password abilitato, due account con UID autorizzati, Firestore Standard in modalità produzione e dominio `gfantola.github.io` autorizzato. Le regole di `messages` devono consentire lettura e creazione soltanto ai due UID previsti, imporre mittente autenticato e destinatario corretto, consentire al solo destinatario la conferma di lettura e impedire cancellazioni e modifiche ai testi. Tutte le altre raccolte devono restare negate salvo necessità esplicite. Non allentare le regole per risolvere problemi di accesso.

## Portale genitore

Tre schede: **Posta**, **Anteprima**, **Materiali**. L'anteprima simula una giornata senza inviare posta reale e separa i progressi di prova da quelli degli agenti. Anche l'URL `index.html?anteprima` è uno strumento di prova, non un'area di sicurezza. La scheda Materiali si sblocca dopo il login Firebase degli elfi; l'accesso effettivo ai documenti è verificato da Google Drive, con login Google personale se necessario.

## Materiali stampabili (v2.14)

I PDF singoli sono conservati in una cartella Drive privata, non pubblicati su GitHub e non salvati in Firestore. I dieci documenti iniziali sono disponibili nella cartella e tramite collegamenti rapidi per data. La cartella è l'archivio completo: i nuovi PDF compaiono subito al suo interno, senza aggiornare il sito. I collegamenti rapidi sono statici; per aggiungerne altri aggiornare `materiali.js` usando l'ID del file Drive, con etichette neutre per non anticipare le sorprese nel codice pubblico.

Per sostituire un PDF, aggiornare i byte del file Drive esistente mantenendone l'ID. Per aggiungerne uno, caricarlo nella cartella privata, nominando il file con il giorno iniziale (`DD_...pdf`). Non creare link pubblici o modificare la condivisione a “chiunque abbia il link”. Il genitore può stampare dalla visualizzazione PDF di Drive o dal menu Condividi/Stampa su iPad. I documenti mantengono il proprio formato di pagina.

La raccolta sperimentale `parentPrints` della v2.13 non è più utilizzata: non occorre aggiungerne le regole, non serve Firebase Storage e non è richiesto un nuovo servizio a pagamento. Se tali regole erano già state pubblicate, si può rimuovere soltanto quel blocco dopo aver verificato che nessun materiale debba essere recuperato. Non cambiare le regole di `messages`.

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
