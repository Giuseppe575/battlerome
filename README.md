# Roma contro Cartagine

Battaglia 3D in tempo reale nel browser, ambientata nelle guerre puniche. Si guidano le legioni di Roma o l'armata di Annibale a Trebbia, Trasimeno, Canne e Zama, in battaglia singola o nelle campagne di Annibale e di Scipione (Baecula, Ilipa, Campi Magni e Zama), cambiando strategia durante lo scontro o combattendo in prima persona.

**Gioca:** https://giuseppe575.github.io/battlerome/

![Elefanti cartaginesi in marcia](anteprima.jpg)

Con *Parti dall'accampamento* si vedono le legioni arrivare, costruire il campo, passare la notte e mettersi in marcia prima dello scontro.

## Comandi

- **Prima della battaglia:** trascina i reparti per schierarli; la posizione decide chi fa da prima linea, ricambio e riserva.
- **Telefono:** tocca un reparto, poi il terreno per muoverlo o un nemico per attaccarlo. Oppure trascina il suo simbolo sul terreno, su un nemico o su un compagno da aiutare. Due dita per zoom e rotazione. *Combatti* passa in prima persona.
- **Computer, prima persona:** WASD per muoversi, Maiusc per correre, mouse per guardare, clic per colpire, tasto destro per parare, F per lanciare.

## File

- `index.html`: pagina e interfaccia
- `sim.js`: simulazione della battaglia
- `campaign.js`: regole delle campagne
- `score.js`: punteggio, gradi, medaglie e sfide via link
- `castra.js`: la scena dell'accampamento romano
- `models.js`: modelli 3D e animazioni
- `main.js`: scena, comandi e prima persona
- `audio.js`, `sounds.js`: audio

- `manifest.webmanifest`, `sw.js`, `icone/`: installazione come app e uso senza internet
- `privacy.html`: informativa sulla privacy

## Crediti

- Suoni: [0 A.D., Wildfire Games](http://www.wildfiregames.com/), licenza [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/). Tagliati, filtrati, normalizzati e mescolati; il file `sounds.js` resta sotto la stessa licenza.
- Grafica 3D: [three.js](https://threejs.org), licenza MIT (`LICENSE-three.txt`).
- Caratteri: [Cinzel](https://github.com/NDISCOVER/Cinzel) e [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans), licenza SIL OFL 1.1 (cartella `caratteri`).
