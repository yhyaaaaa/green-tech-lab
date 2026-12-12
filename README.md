# 🌍 Green Tech Lab — two live demos

Two live, offline demos for a green-tech talk for kids aged 8–12. Presenters use them to show how the technology actually works.

| Demo | What happens |
|---|---|
| 🦹 **Hacker Lab** (Earth's Bodyguards) | The room invents pretend passwords. A real password-cracking program attacks each one live: first a list of about 12,000 famous passwords, then every possible combination. A leaderboard keeps the strongest ones. |
| 🤖 **Robot Recycler** (Giving the Planet Superpowers) | A real object-detection AI watches the webcam, draws boxes around objects, names them and sorts them into recycling bins. It includes 11 sample photos, two of which fool the AI. |

## Run it

- **Windows:** double-click **`Start Demo.bat`**. It needs Python and opens `http://localhost:8000`.
- **Any computer:** double-click **`index.html`**. Everything works offline.
- Or serve the folder with any static server, e.g. `python -m http.server 8000`.

Use Chrome or Edge.

**Keys**

- **F** full screen
- **→ / ←** next / previous demo
- **N** presenter notes
- **Esc** home

## How it works

- Plain HTML, CSS and JavaScript, with no build step.
- The AI is [COCO-SSD](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd) (SSDLite MobileNet v2) on [TensorFlow.js](https://www.tensorflow.org/js), running in the browser.
- The model is bundled in `vendor/`:
  - `vendor/ssdlite/` holds the original model files.
  - `vendor/ssdlite-model.js` is the same model packed into one script, so it also loads from `file://`.
- The object-to-bin rule is a simple lookup list.
- The password cracker's "super-computer" time assumes 10 billion guesses per second.

## Credits

- TensorFlow.js and COCO-SSD © Google, Apache License 2.0.
- Sample photos from Wikimedia Commons under their own licences (CC0, CC BY, CC BY-SA). Authors and links are in [`demo-photos/CREDITS.txt`](demo-photos/CREDITS.txt).
- Password facts: NordPass "Top 200 most common passwords". Recycling-robot fact: AMP Robotics.
