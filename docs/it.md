<h1 align="center">
  <img src="../custom_components/smart_lights/brand/icon.png" width="72" height="72" alt=""><br>
  Smart Lights
</h1>

<p align="center">Spegni la luce dal pulsante a parete e puoi riaccenderla dall’app.</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&amp;repository=ha-smart-lights&amp;category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" width="255" height="40" alt="Apri Smart Lights nel Marketplace di Home Assistant"></a>
</p>

<p align="center"><a href="../README.md">English</a> · <a href="../CONTRIBUTING.md">Sviluppo</a></p>

<p align="center">
  <a href="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml"><img src="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml/badge.svg?branch=main&amp;event=push" alt="Build e controlli"></a>
  <a href="https://github.com/danielebuso/ha-smart-lights/releases"><img src="https://img.shields.io/github/v/release/danielebuso/ha-smart-lights?include_prereleases&amp;label=release" alt="Ultima versione, incluse le beta"></a>
  <a href="../CONTRIBUTING.md#checks-on-github"><img src="https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fgithub.com%2Fdanielebuso%2Fha-smart-lights%2Freleases%2Flatest%2Fdownload%2Fcoverage.svg&amp;query=(%2F%2F*%5Blocal-name()%3D%22text%22%5D)%5Blast()%5D&amp;label=coverage&amp;color=238636" alt="Copertura dei test Python dell’ultima versione stabile"></a>
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-087eb4" alt="Licenza MIT"></a>
</p>

Se il pulsante in cucina spegne il relè KNX, le due Hue del lampadario rimangono senza corrente e non puoi più riaccenderle dall’app.

Con Smart Lights puoi usare lo stesso pulsante per comandare le lampadine. Premi per accendere o spegnere, tieni premuto per regolare la luminosità. Il relè rimane acceso e puoi sempre comandarlo a parte.

![Due lampadine, una pulsantiera KNX e un pulsante wireless nel pannello Smart Lights](panel-it.png)

Qui il [lampadario](../examples/pendant.yaml) si comanda sia dalla pulsantiera KNX che da un pulsante wireless. In Home Assistant hai un’unica luce da aggiungere alla dashboard, senza dover creare automazioni o aiutanti.

Se una delle due lampadine fa troppa luce sul tavolo, in **Distribuzione luminosità** puoi abbassarla rispetto all’altra. Nell’esempio la lampadina di destra ha uno scarto di −20 punti. Con il cursore al 65% quella di sinistra va al 78% e quella di destra al 58%. Al massimo arrivano entrambe al 100%.

## Cosa ti serve

- Una o più lampadine già configurate in Home Assistant.
- Un pulsante KNX oppure un [pulsante wireless](../examples/event_button.yaml) che esponga le pressioni tramite un’entità `event.*`.
- Se vuoi gestire anche l’alimentazione, puoi usare un relè KNX, una presa smart o un’altra entità `switch.*` o `light.*`.

Il pulsante deve poter inviare un comando indipendente dal relè. Se toglie direttamente corrente alle lampadine, Smart Lights da solo non può tenerle alimentate.

## Installazione

Serve Home Assistant 2026.12.3 o successivo.

1. In **Impostazioni → Marketplace → Aggiungi da link** incolla `danielebuso/ha-smart-lights` e premi **Aggiungi**. Se richiesto, collega GitHub.
2. Seleziona **Smart Lights → Installa**. Riavvia Home Assistant e ricarica la pagina.
3. In **Impostazioni → Dispositivi e servizi → Aggiungi integrazione** cerca **Smart Lights**.

<details>
<summary>Installazione manuale e aggiornamenti</summary>

Prima di aggiornare fai un backup. Scarica `smart-lights-<versione>.zip` dalle [release](https://github.com/danielebuso/ha-smart-lights/releases) ed estrailo nella cartella di configurazione di Home Assistant. Verifica che ci sia `custom_components/smart_lights/manifest.json`.

Per aggiornare sostituisci solo `custom_components/smart_lights/`. I punti luce sono in `/config/smart_lights/`. Riavvia Home Assistant e ricarica la pagina.

</details>

## Configura il primo punto luce

1. Apri **Smart Lights** dal menu laterale con un account amministratore. Dai un nome al punto luce, scegli la prima lampadina e premi **Configura**.
2. Con **Aggiungi luce** seleziona le altre lampadine del lampadario.
3. Premi **Aggiungi comando** per ogni pulsante. Se usi KNX e hai già importato il progetto ETS in Home Assistant, puoi scegliere gli indirizzi proposti per accensione e dimming. In alternativa premi **Ascolta** e aziona il pulsante a parete.
4. Per un pulsante wireless scegli l’entità e la pressione da usare. Per il dimming associa gli eventi di salita, discesa e rilascio.
5. In **Alimentazione** puoi selezionare il relè o la presa smart. Lascia attiva l’opzione **Mantieni alimentate le luci**.
6. Prova i comandi in **Anteprima** e salva con il punto luce disattivato. L’anteprima è una simulazione. **Ascolta** legge il bus reale.

Prima di attivare il punto luce disabilita le eventuali automazioni che usano gli stessi pulsanti. Poi seleziona **Attiva il punto luce** e premi **Salva**.

## La lampada da scrivania senza relè

Con una pressione breve sul pulsante dello studio continui a comandare la luce della stanza. Se lo tieni premuto, accendi o spegni solo la lampadina IKEA sulla scrivania.

In ETS assegna alla pressione lunga un indirizzo di gruppo dedicato e configura un solo invio per pressione. In Smart Lights seleziona la lampadina, associa il comando e lascia vuota la sezione **Alimentazione**. La lampada rimane collegata alla presa.

## Configurazione YAML

Quando salvi dal pannello, Smart Lights crea un file YAML per ogni punto luce in `/config/smart_lights/`. Puoi modificare lo stesso file a mano o tenere la cartella in un repository Git privato.

<details>
<summary>Vedi lo YAML della lampada da scrivania</summary>

```yaml
name: Lampada da scrivania
enabled: false
lights:
  - light.desk_bulb
controls:
  - name: Pressione lunga
    address: "5/0/9"
    action: toggle
power: []
```

Puoi partire da questo esempio con **Incolla YAML**. Sostituisci `light.desk_bulb` e `5/0/9` con l’entità e l’indirizzo del tuo impianto prima di attivare il punto luce.

</details>

Home Assistant controlla i file ogni 10 secondi. Se uno contiene un errore, continua a usare l’ultima configurazione valida fino al riavvio. Correggi il file prima di riavviare.

Nella [guida alla configurazione](configurazione.md) trovi tutti i campi YAML, le opzioni per il feedback KNX e i controlli da fare se qualcosa non funziona.

[Segnala un problema](https://github.com/danielebuso/ha-smart-lights/issues)
