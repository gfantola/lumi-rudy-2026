# Elf Mission Control — v2.1

## Pubblicazione GitHub Pages
1. Crea un repository pubblico, per esempio `lumi-rudy-2026` (non caricare il kit genitori).
2. Carica nella radice tutti i file e la cartella assets presenti nello ZIP, non lo ZIP stesso.
3. Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save.
4. Copia l’indirizzo effettivo indicato in Pages quando il sito è attivo. Aprilo da iPad.
5. Invia l’indirizzo a ChatGPT per creare il QR reale nella lettera del 3 dicembre.

## Aggiornamenti
Modifica solo messaggi.js. Aggiungi una chiave numerica da 1 a 24 con place, title, headline, text, emoji; facoltativi effect, image (percorso relativo in assets), imageAlt, treasure (melodie/intesa/meraviglia). I primi 6 giorni sono predisposti; dal 7 in poi nessuna missione è fissata. Per attivare il minigioco tennis in un messaggio usa effect: "game".

## Prova
Apri index.html (offline, insieme ai file allegati) oppure il sito pubblicato. Aggiungi ?anteprima all’URL per simulare una data. Codici scenografici M-24 e C-06. Sblocco in Europe/Rome: passato consultabile, futuro bloccato. I giorni privi di contenuto mostrano attesa. Il blocco e i codici non sono sicurezza reale; non inserire dati privati.

## Elf Tracker
Mappa SVG con cartografia Natural Earth (pubblico dominio), integrata offline. Mostra solo spostamenti già sbloccati fino al giorno selezionato; nei giorni senza messaggi mostra l’ultimo segnale. Le coordinate della base sono indicative della Sardegna, non un indirizzo. Per nuove destinazioni aggiungi nel messaggio `coords: [longitudine, latitudine]` e `locationName: "Luogo"`, oppure registra un luogo in TRACKER_PLACES in tracker.js. Le rotte sono scenografiche, non itinerari reali.
