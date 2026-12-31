<h1 align="center">
  <img src="../custom_components/smart_lights/brand/icon.png" width="72" height="72" alt=""><br>
  Smart Lights
</h1>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&amp;repository=ha-smart-lights&amp;category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" width="255" height="40" alt="Apri Smart Lights nel Marketplace di Home Assistant"></a>
</p>

<p align="center"><a href="../README.md">English</a> · <a href="../CONTRIBUTING.md">Sviluppo</a></p>

<p align="center">
  <a href="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml"><img src="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml/badge.svg?branch=main&amp;event=push" alt="Build e controlli"></a>
  <a href="https://github.com/danielebuso/ha-smart-lights/releases"><img src="https://img.shields.io/github/v/release/danielebuso/ha-smart-lights?include_prereleases&amp;label=release" alt="Ultima versione, incluse le beta"></a>
  <a href="../CONTRIBUTING.md#checks-on-github"><img src="https://github.com/danielebuso/ha-smart-lights/releases/latest/download/coverage.svg" alt="Copertura dei test Python dell’ultima versione stabile"></a>
  <a href="#hacs"><img src="https://img.shields.io/badge/HACS-custom-41BDF5" alt="Aggiungi come repository personalizzato in HACS"></a>
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-087eb4" alt="Licenza MIT"></a>
</p>

Se il pulsante in cucina spegne il relè KNX, le Hue rimangono senza corrente e non puoi più riaccenderle dall’app.

Con Smart Lights usi lo stesso pulsante per accenderle, spegnerle e regolare la luminosità. Il relè rimane acceso e puoi sempre comandarlo a parte.

![Due lampadine, una pulsantiera KNX e un pulsante wireless nel pannello Smart Lights](panel-it.png)

Puoi impostare uno scarto di luminosità per ogni lampadina. In questo esempio, se porti il cursore al 65%, una va al 78% e l’altra al 58%. Al massimo arrivano entrambe al 100%.

## Esempi

- [Lampada da scrivania](../examples/desk.yaml) comandata con una pressione lunga su un pulsante KNX. In questo caso non c’è nessun relè.
- [Lampadario con due lampadine](../examples/pendant.yaml) comandato sia da KNX che da un pulsante wireless. Quando spegni la luce il relè rimane acceso.
- [Lampada collegata a una presa smart](../examples/event_button.yaml) comandata da un pulsante che espone un’entità `event.*` in Home Assistant. Questo esempio funziona anche senza KNX.

Gli esempi sono disattivati. Prima di attivarli sostituisci le entità, gli indirizzi e i nomi degli eventi con quelli del tuo impianto.

## Installazione

Per usare Smart Lights serve Home Assistant 2026.12.3 o successivo. Il pannello usa la lingua del tuo profilo HA. Al momento sono disponibili italiano e inglese. Per le altre lingue viene usato l’inglese.

Se hai già installato Smart Lights fai un backup prima di aggiornare.

### [Marketplace di Home Assistant](https://www.home-assistant.io/integrations/marketplace/)

In **Impostazioni → Marketplace → Aggiungi da link** inserisci `danielebuso/ha-smart-lights`. Collega GitHub se richiesto. Seleziona **Integrazione** e installa la versione desiderata.

### [HACS](https://www.hacs.xyz/docs/faq/custom_repositories/)

Apri **Repository personalizzati** e aggiungi `https://github.com/danielebuso/ha-smart-lights` come **Integrazione**. Scarica Smart Lights.

### Installazione manuale

Scarica `smart-lights-<versione>.zip` dalle [release](https://github.com/danielebuso/ha-smart-lights/releases). Estrailo nella cartella di configurazione di Home Assistant. Verifica che ci sia `custom_components/smart_lights/manifest.json`. Lo ZIP chiamato `smart_lights.zip` è destinato a Marketplace e HACS.

### Dopo l’installazione

Riavvia Home Assistant. Alla prima installazione apri **Impostazioni → Dispositivi e servizi → Aggiungi integrazione → Smart Lights**. Basta una sola istanza. Per un aggiornamento conserva l’integrazione esistente e la cartella dei punti luce `/config/smart_lights/`. Dopo il riavvio aggiorna la pagina del browser.

## Configurare il primo punto luce

1. Apri **Smart Lights** come amministratore. Scrivi il nome e scegli la prima lampadina fisica. In alternativa usa **Incolla YAML** con uno degli esempi. Premi **Configura**.
2. Aggiungi le altre lampadine e premi **Aggiungi comando** per ciascun ingresso. Se più pulsanti inviano allo stesso indirizzo KNX, inseriscilo una volta sola. Per un pulsante wireless scegli l’entità e la pressione che vuoi usare. Se HA non propone un elenco, scrivi il nome dell’evento.
3. Scegli l’alimentazione solo se serve. Il pulsante deve poter inviare un comando indipendente dal relè. Se interrompe direttamente la corrente, il software da solo non può mantenere raggiungibili le lampadine.
4. **Conferma** aggiorna la bozza. In **Anteprima** puoi simulare pressioni e luminosità senza comandare le luci. **Ascolta** riceve invece telegrammi reali.
5. Premi **Salva** con il punto disattivato. Controlla entità e indirizzi. Disabilita le vecchie automazioni che reagiscono agli stessi ingressi e verifica che ci sia un solo mittente per ogni feedback. Seleziona **Attiva il punto luce** e salva di nuovo.
6. In dashboard usa la nuova luce virtuale per accensione e luminosità. Tieni separato il comando dell’alimentazione. Per tornare alle vecchie automazioni, prima disattiva il punto luce e salva.

L’integrazione usa le entità di HA già disponibili. Non crea automazioni o aiutanti e lascia invariato il progetto ETS.

## File YAML e backup

Il pannello e l’editor di testo lavorano sugli stessi file in `/config/smart_lights/`. Puoi versionare la cartella in un repository Git privato. Per esempio, con un pulsante KNX che invia già lo stato desiderato puoi usare questo file.

```yaml
name: Lampada da lettura
enabled: false
lights:
  - light.reading_lamp
controls:
  - name: Pulsante a parete
    address: "5/0/9"
    action: on_off
power: []
knx:
  state: "5/1/9"
```

- Il pannello genera `lampada_da_lettura.yaml` e, in caso di collisione, aggiunge `_2`, `_3` e così via. Prima di premere **Configura** puoi impostare il nome del file nelle **Opzioni avanzate**. Il nome senza estensione identifica la luce. Per rinominarla mantenendo l’identità modifica solo `name`.
- Il salvataggio dal pannello convalida i file e applica la configurazione. Il backend controlla le modifiche esterne ogni 10 secondi. **Ricarica** aggiorna il pannello e rilegge il progetto KNX. Se imposti `enabled: true` nel file, il punto si attiva al prossimo caricamento valido.
- Se il file è cambiato altrove, il pannello rifiuta il salvataggio. Copia la bozza e ricarica prima di unire le modifiche. Un errore in un file esterno lascia in memoria l’ultima configurazione valida della sessione. Correggilo prima di riavviare HA.
- File UTF-8 fino a 32 KiB, senza alias, inclusioni o chiavi duplicate. Il nome prima di `.yaml` accetta da 1 a 63 lettere minuscole, numeri o trattini bassi e deve cominciare con una lettera o un numero. Evita gruppi che comprendono la luce virtuale stessa. Assegna ogni lampadina, comando, alimentazione e indirizzo di feedback a un solo punto attivo.

Se hai modificato a mano due file YAML e hai fatto un errore in entrambi, puoi correggerli e salvarli uno alla volta dal pannello. I punti luce continuano a funzionare con la configurazione precedente finché tutti i file sono validi. Quando importi un file, controlla i numeri con lo zero iniziale. `010` vale 10 e `4.0` viene accettato come 4.

Se disattivi un punto luce, HA conserva gli ID delle entità. Se lo elimini dal pannello, rimuove dal registro la luce e l’eventuale interruttore del relè KNX. Se passi dal relè a una presa smart, sul punto attivo viene rimosso solo l’interruttore del relè. Se invece togli il file dalla cartella, gli ID rimangono disponibili nel caso lo rimettessi.

## Comandi, luminosità e alimentazione

| Campo | Comportamento |
| --- | --- |
| `controls` | Lista di comandi KNX e/o eventi. `on_off` segue il valore KNX 0/1. `toggle` inverte lo stato a ogni scrittura, anche con due valori identici. `on` e `off` impongono lo stato. |
| `address` e `dim` | Indirizzo KNX a tre livelli per il comando e indirizzo facoltativo per il DPT 3.007. Pressione e rilascio gestiscono una rampa continua. I valori 0 e 8 la fermano. Smart Lights ignora l’ampiezza dei singoli step. |
| `entity`, `event` e `hold` | Per pulsanti wireless scegli un’entità `event.*` con attributo `event_type`. Associa gli eventi per salita, discesa e rilascio. Se il dispositivo espone solo eventi ZHA grezzi o MQTT serve un adattamento. |
| `brightness` | `restore` ricorda l’ultimo livello ed è attivo di default. `travel_seconds` regola la durata da 1 a 12 secondi, con 4 secondi di default. `offsets` associa a ogni lampadina uno scarto da −100 a +100 punti, indipendente dall’ordine. |
| `power` | Lista vuota oppure un’alimentazione attiva. Puoi usare un’entità `switch.*` o `light.*`, oppure un indirizzo KNX `switch` con `state` facoltativo. Con il relè KNX compare anche uno switch hardware separato. Le bozze disattivate possono contenere più alimentazioni. |
| `keep_on` | Con `true` lo spegnimento software mantiene l’alimentazione. Con `false` la toglie. Quando ripristina l’alimentazione, Smart Lights attende fino a 10 secondi che tornino disponibili le lampadine. |

### Feedback KNX

Smart Lights cerca comandi, dimming e alimentazioni nel progetto ETS già importato nell’[integrazione KNX di HA](https://www.home-assistant.io/integrations/knx/). Verifica gli abbinamenti suggeriti. Se ci sono più corrispondenze puoi usare **Ascolta** o l’inserimento manuale. La lettura del progetto e dei telegrammi dipende dalla versione dell’integrazione KNX di HA.

Quando aggiungi un comando KNX, il feedback è disattivato. Prima di attivarlo controlla su quali indirizzi scriverà Smart Lights. Se poi rimuovi il pulsante, il punto luce continua a inviare il feedback. Ad esempio, il display a parete può ancora aggiornarsi quando accendi la luce dall’app.

Usa indirizzi distinti per comandi e feedback. Se un’altra integrazione pubblica già lo stato acceso/spento, ometti `knx.state`. Per inviare anche i livelli intermedi a un display KNX, ad esempio, aggiungi questo blocco al punto luce.

```yaml
knx:
  brightness_state: "4/4/11"
  brightness_feedback: always
```

In **Opzioni avanzate → Feedback luminosità KNX** scegli una modalità per tutto il punto luce.

- **Solo a fine regolazione** (`final`, predefinita) invia il livello finale al rilascio o a fine corsa. Per i cursori dell’app e le variazioni dirette delle lampadine attende 500 ms senza variazioni.
- **Sempre** (`always`) invia anche i livelli intermedi.

Entrambe evitano invii identici consecutivi e portano il livello a zero allo spegnimento. Lo stato acceso/spento è indipendente. Le letture KNX possono ricevere il valore corrente anche durante la regolazione. Il campo facoltativo `brightness_feedback` richiede `brightness_state`.

Se una lampadina non risponde, Smart Lights prova a comandare le altre e indica quali hanno dato errore. Con `keep_on: false` allo spegnimento toglie comunque l’alimentazione. Se nel lampadario hai anche lampadine che puoi solo accendere o spegnere, per calcolare la luminosità considera solo quelle dimmerabili.

Se un pulsante inverte due volte la luce, controlla eventuali automazioni residue e verifica se invia anche al rilascio. Per [segnalare un problema](https://github.com/danielebuso/ha-smart-lights/issues) puoi scrivere in italiano o in inglese. Allega solo esempi con dati fittizi.
