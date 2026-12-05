<div align="center">

# Tabellone Tombola — Amici dell’ECOVAM

**Tabellone digitale ad alta visibilità progettato per videoproiettore, con gestione premi, estrazione manuale o assistita da computer e funzionamento 100% offline.**

[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6+-F7DF1E?logo=javascript&logoColor=black)](./game.js)
[![Offline Ready](https://img.shields.io/badge/Offline-100%25-235d43)](#funzionamento-offline)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-blue)](#struttura-del-progetto)
[![Tests Passing](https://img.shields.io/badge/Tests-13%20passed-success)](./tests/game.test.cjs)
[![Design](https://img.shields.io/badge/Design-ECOVAM%20Light%20Theme-235d43)](./theme-light.css)

[Panoramica](#panoramica) • [Caratteristiche](#caratteristiche-principali) • [Guida Operatore](#guida-operatore-per-levento) • [Gestione Premi](#gestione-dei-premi) • [Architettura](#architettura-del-software) • [Test](#test-e-qualità)

</div>

---

## Panoramica

Applicazione web monolitica, autonoma e leggera realizzata per la tombola dell’associazione **Amici dell’ECOVAM O.d.V.** di Cremona.

È studiata per essere proiettata tramite computer su maxi-schermo o parete durante l’evento pubblico. La sua priorità progettuale è la **massima leggibilità a distanza** e l’**accessibilità per persone anziane o con difficoltà visive**: l’interfaccia combina una matrice 1–90 ad alto contrasto con un quadrante dedicato che mostra gli **ultimi 4 numeri estratti a caratteri giganti** (fino a oltre 100px), evidenziando il più recente in giallo dorato brillante.

L’identità visiva riprende fedelmente la palette chiara e la tipografia del sito ufficiale dell’associazione ([ecovam.credici.org](https://ecovam.credici.org/)): verde foresta `#235d43`, fondo naturale `#f6f8f5`, accento giallo `#ffe600` e font istituzionale **Outfit**, con tutti gli asset (incluso il logo vettoriale rasterizzato) memorizzati localmente per garantire il funzionamento completo anche in assenza di rete internet.

---

## Caratteristiche principali

- **Tabellone 90 numeri ad alto contrasto**:
  - Matrice 10×9 ottimizzata per formati 16:9, 16:10 e 4:3.
  - Numeri non estratti su sfondo bianco nitido; numeri estratti in verde foresta scuro `#235d43` con testo bianco ad altissimo rapporto di contrasto (> 7.5:1).
  - L’ultimo numero estratto si distingue sia per il fondo giallo vivo `#ffe600` che per un doppio bordo di sicurezza visiva, utile in caso di proiettori a bassa saturazione o luce ambientale intensa.
- **Quattro ultimi estratti in formato gigante**:
  - Riquadro ad alta evidenza visiva sul lato destro della schermata.
  - Mostra i 4 numeri più recenti in ordine cronologico inverso (l’ultimo appena estratto occupa la posizione principale con risalto cromatico).
  - Facilita il pubblico seduto in fondo alla sala o con ridotta acuità visiva.
- **Doppia modalità di estrazione**:
  - **Manuale da bussolotto (default)**: l’operatore può segnare i numeri cliccando direttamente sulla casella del tabellone oppure digitando il numero nel campo dedicato e premendo Invio.
  - **Automatica assistita da computer**: abilitabile opzionalmente dal pannello *Impostazioni*. Il pulsante *Genera numero* effettua un’estrazione casuale priva di bias crittografico (`crypto.getRandomValues` con algoritmo di rigetto uniforme) pescando esclusivamente tra i numeri non ancora estratti.
- **Tracciatore premi in tempo reale (`x_fatte / x_totali`)**:
  - Contatori per **Ambo**, **Terna**, **Quaterna**, **Cinquina** e **Tombola**.
  - Visualizzazione chiara dell’avanzamento (es. `8 / 12` per indicare 8 ambi vinti su 12 previsti).
  - Supporto per totali non prefissati: se il totale è sconosciuto o variabile, il contatore mostra `n / ?` senza bloccare le registrazioni.
  - Finestra di dialogo accessibile per incrementare, decrementare e configurare i massimali.
- **Correzione errori e cronologia sicura**:
  - Pulsante **Annulla ultimo** per revocare tempestivamente un’estrazione errata.
  - Cliccando su un qualsiasi numero già segnato, il sistema chiede conferma e ne permette la rimozione puntuale senza alterare l’ordine cronologico dei restanti estratti.
- **Persistenza automatica locale (`localStorage`)**:
  - Salva lo stato in tempo reale nel browser. Se la pagina viene ricaricata o chiusa accidentalmente, la partita riprende esattamente dal punto in cui si trovava.
  - Pulsante protetto **Nuova partita** per azzerare numeri e premi vinti preservando i massimali configurati.
- **Zero dipendenze e zero installazioni**:
  - Nessun server, nessun pacchetto npm a runtime, nessun framework esterno.
  - Funziona aprendo direttamente `index.html` con doppio clic in qualsiasi browser moderno (Chrome, Edge, Firefox, Safari).

---

## Guida operatore per l’evento

### 1. Preparazione prima dell’inizio

1. **Collegare il PC al proiettore** e impostare la modalità di visualizzazione su **Duplica schermo** (`Tasto Windows + P` su Windows).
2. **Aprire `index.html`** con Google Chrome o Microsoft Edge.
3. Premere il pulsante **Schermo intero** nell’intestazione (oppure il tasto `F11`) per rimuovere barre del browser e distrazioni.
4. Cliccare su **Gestisci premi**:
   - Inserire il numero totale di premi in palio per ciascuna categoria (es. se ci sono 10 ambi in palio, scrivere `10` nella colonna *Totale*).
   - Se per una categoria i premi non sono noti a priori, lasciare il campo vuoto: il tabellone indicherà `0 / ?`.
   - Cliccare **Fatto**.
5. Posizionarsi in fondo alla sala e accertarsi che i numeri e le scritte siano perfettamente leggibili con l’illuminazione reale.

### 2. Durante la partita (Estrazione manuale tradizionale)

- Quando viene estratto un numero dal bussolotto fisico:
  - **Via tastiera**: digitare il numero nel campo in basso a sinistra e premere `Invio`. Il focus rimane nel campo per la chiamata successiva.
  - **Via mouse/touch**: cliccare direttamente sulla casella corrispondente sul tabellone.
- Il tabellone evidenzierà il numero in giallo e aggiornerà il conteggio totale e il riquadro degli ultimi 4 estratti.
- All’annuncio di una vincita (es. un ambo):
  - Cliccare su **Gestisci premi** e premere il pulsante `+` accanto alla voce corrispondente.

### 3. Durante la partita (Estrazione assistita dal computer)

1. Cliccare su **Impostazioni** in alto a destra.
2. Attivare la casella **Estrazione con il computer** e chiudere la finestra.
3. Il pulsante giallo **Genera numero** diventerà attivo: a ogni clic estrarrà un numero casuale univoco tra quelli non ancora usciti.

### 4. Correzione di uno sbaglio

- Se è stato segnato un numero per errore:
  - Se è l’**ultimo estratto**: cliccare su **Annulla ultimo**.
  - Se è un **numero precedente**: cliccare sulla sua casella verde sul tabellone e confermare la rimozione nel messaggio che appare.

### 5. Termine della partita / Partita successiva

- Per iniziare una nuova partita: cliccare su **Impostazioni** → **Nuova partita** → confermare.
- I numeri estratti e i premi assegnati torneranno a zero, mentre i totali dei premi configurati rimarranno memorizzati per la manche successiva.

---

## Gestione dei premi

La tabella premi è visibile a tutto schermo nella fascia inferiore del tabellone. È pensata per informare costantemente sia i giocatori che l’animatore della serata su quanti premi rimangono a disposizione:

| Categoria | Formato visualizzato | Esempio | Significato |
|---|:---:|:---:|---|
| **Ambo** | `fatti / totali` | `2 / 2` | Tutti gli ambi previsti sono stati assegnati |
| **Terna** | `fatti / totali` | `1 / 2` | 1 terna assegnata, 1 ancora da vincere |
| **Quaterna** | `fatti / totali` | `0 / 1` | Quaterna non ancora uscita |
| **Cinquina** | `fatti / totali` | `0 / 1` | Cinquina non ancora uscita |
| **Tombola** | `fatti / totali` | `0 / 1` | Tombola finale in palio |

*Nota di garanzia*: il software gestisce l’avanzamento numerico dei premi con validazione locale. La verifica delle cartelle fisiche dei giocatori rimane di competenza della giuria/animatore di sala.

---

## Architettura del software

Il progetto applica una rigorosa separazione delle responsabilità tra **motore di stato puro** e **livello di presentazione DOM**:

```
ecovam-tombola/
├── index.html            # Markup semantico, landmark accessibili, dialoghi nativi
├── style.css             # Layout base, griglia fluida, proporzioni proiettore
├── theme-light.css       # Palette cromatica ECOVAM (contrasti e colori istituzionali)
├── game.js               # Motore funzionale puro (stato, regole, RNG crittografico)
├── app.js                # Controller UI, eventi DOM, gestione tastiera e localStorage
├── DESIGN.md             # Token di design, metriche tipografiche e test di contrasto
├── README.md             # Documentazione per sviluppatori e operatori
├── .gitignore            # File di sistema ed editor esclusi dal tracking
├── assets/
│   ├── logo.png          # Logo ufficiale Amici dell'ECOVAM O.d.V.
│   └── outfit.ttf        # Font tipografico Outfit (versione variabile locale)
└── tests/
    └── game.test.cjs     # Suite di unit test automatizzati con node:test
```

### Motore di stato (`game.js`)

Il file `game.js` è una libreria UMD (Universal Module Definition) completamente disaccoppiata dal browser:
- **Funzioni pure e immutabilità**: ogni operazione (`addNumber`, `undoLast`, `removeNumber`, `incrementPrize`, `decrementPrize`, `setPrizeTotal`, `newGame`, `drawRandom`) riceve lo stato corrente e restituisce un nuovo stato validato senza mutare l’originale.
- **RNG crittografico non polarizzato**: `drawRandom` accetta facoltativamente un generatore casuale iniettabile. A runtime nel browser sfrutta `window.crypto.getRandomValues` con scarto uniforme del resto, evitando il modulo bias tipico delle implementazioni ingenue.
- **Normalizzazione robusta**: `normalizeState` gestisce payload corrotti o incompleti da storage/JSON e garantisce l’integrità delle strutture dati (`drawn: number[]`, `prizes: Record<string, { done, total }>`).

---

## Test e qualità

La logica di gioco è coperta da unit test automatizzati eseguiti con il test runner integrato di Node.js (`node:test`), senza bisogno di installare Jest, Vitest o dipendenze esterne.

Per eseguire i test:

```bash
node --test tests/game.test.cjs
```

### Aspetti verificati dalla suite:
1. Creazione di stati predefiniti indipendenti con totali indefiniti (`null`).
2. Normalizzazione e sanificazione di stati persistiti malformati, parziali o serializzati in JSON.
3. Rifiuto di numeri duplicati, fuori intervallo (1–90) o non interi.
4. Mantenimento dell’ordine cronologico sia su inserimento che su rimozione puntuale o annullamento.
5. Regole dei contatori premi: limite inferiore a 0, rispetto del tetto massimo quando noto, accettazione di incrementi con massimale aperto.
6. Validazione dei totali: rifiuto di totali negativi o inferiori ai premi già assegnati.
7. Reset partita: azzeramento dei numeri estratti e dei premi vinti con preservazione dei massimali impostati.
8. Estrazione casuale su set residuo con verifica di uniformità e compatibilità sia con `Math.random` che con `crypto.getRandomValues`.
9. Esportazione uniforme dell'API sia in ambiente CommonJS (`module.exports`) che globale browser (`window.TombolaGame`).

---

## Requisiti di sistema

- **Browser supportati**: Google Chrome 90+, Microsoft Edge 90+, Mozilla Firefox 88+, Safari 15.4+ (supporto nativo ai tag `<dialog>`).
- **Sistema operativo**: Qualsiasi (Windows 10/11, macOS, Linux, ChromeOS).
- **Risoluzione consigliata**: 1920×1080 (Full HD) o 1280×720 (HD), con layout adattabile fluido a qualsiasi rapporto d’aspetto.

---

<div align="center">

**Realizzato per l’associazione Amici dell’ECOVAM O.d.V. (Cremona) in collaborazione con l’ecosistema #Credici.**

[Torna all'inizio](#tabellone-tombola--amici-dellecovam)

</div>
