# J.A.R.V.I.S. 9.0 — pacchetto aggiornato

## Cosa contiene
- `index.html`: interfaccia mobile, chat multi-turno, sintesi vocale italiana, riconoscimento vocale a richiesta.
- `worker.js`: proxy server-side per Gemini API. La chiave resta sul server e non viene esposta nella pagina.
- `README.txt`: configurazione e limiti.

## Importante: collegamento AI
La pagina statica da sola non può collegarsi in modo sicuro a un modello AI con una chiave segreta. Serve un piccolo endpoint server-side. Il Worker è fornito come codice, ma deve essere configurato e pubblicato da un adulto responsabile che gestisca l'account e la chiave API.

1. Un genitore/tutore verifica i termini di età e crea/gestisce gli account necessari.
2. Crea un Worker e incolla `worker.js`.
3. Nelle impostazioni/secrets del Worker aggiunge `GEMINI_API_KEY` con una chiave valida ottenuta da Google AI Studio. Non condividerla in chat e non inserirla nel repository.
4. Pubblica il Worker e copia il suo URL.
5. Pubblica `index.html` su GitHub Pages come `index.html`.
6. Apri JARVIS, vai in ⚙ > Configurazione AI, incolla l'URL del Worker e premi SALVA.

Il Worker usa `gemini-3.5-flash-lite`, indicato da Google come modello recente da provare per i nuovi progetti. La disponibilità gratuita e le quote dipendono dal progetto e possono cambiare: l'adulto che gestisce l'account deve verificare la pagina limiti/prezzi prima dell'uso. Non collegare un metodo di pagamento se si vuole restare sul piano gratuito. Se il modello non è disponibile per quel progetto, il Worker restituirà un errore e va scelto un modello effettivamente disponibile nel piano gratuito.

## Voce e microfono su iPhone
- Aprire la pagina in Safari e premere `TEST VOCE` una prima volta: iOS può richiedere un'interazione dell'utente prima di riprodurre audio.
- Per parlare, premere `PARLA`, consentire il microfono e pronunciare la richiesta. Il riconoscimento vocale web non è supportato in modo uniforme da tutti i browser.
- La sintesi vocale usa le voci italiane disponibili su iPhone.
- Una pagina web non può garantire ascolto continuo in background o a schermo bloccato su iOS. JARVIS non registra in background.

## Limiti
- La fascia gratuita non è illimitata e può avere quote/rate limit.
- La risposta vocale dipende dalle impostazioni audio, dal browser e dalle voci installate.
- Le funzioni Spotify/WhatsApp e i comandi di sistema non vengono aggiunti da questo aggiornamento: richiedono integrazioni e autorizzazioni specifiche.


AGGIORNAMENTO 9.1: migliorata la gestione della sintesi vocale su Safari/iOS (ripresa coda, gestione eventi e diagnostica errori). La riproduzione dipende comunque dal supporto del browser e dalle impostazioni audio del dispositivo.

JARVIS 10.1 — FIX CONVERSAZIONE
- Cronologia normalizzata per le richieste successive.
- Timeout client portato a 60 secondi.
- Worker con gestione delle sequenze user/model e retry limitati per errori temporanei.
- L'interfaccia mostra i dettagli restituiti dal Worker invece di nascondere ogni errore.
- Mantiene la chiave URL del Worker già salvata sul dispositivo.
- Mantiene GEMINI_API_KEY esclusivamente come secret nel Worker Cloudflare.
Dopo la sostituzione dei file, pubblicare index.html e worker.js insieme e aggiornare il Worker su Cloudflare.
Non condividere mai la chiave API.
