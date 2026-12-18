# Arif & Madiha — Our Little Paris Adventure

An interactive 3D romantic adventure built with **Three.js**, **HTML**, **CSS**, and **JavaScript**. Designed for both **desktop** and **Android/mobile** browsers.

## Included Files
- `index.html` — Entry point, invitation screen, Kashmir-to-Paris cinematic, controls, and game loop
- `parisWorld.js` — Paris boulevard, Haussmann buildings, Eiffel Tower, NPCs, collisions
- `parisInteriors.js` — Enterable shops & studios (Café Florette, Bistro Étoile, Douceurs Donuts, Papeterie Lumière, Studio Souvenir)
- `dialogueAndGifts.js` — Dialogue flows, shopping, held props, 4 handwritten letters, Photo Booth Polaroids
- `concertVenue.js` — Grand Scène live concert arena, LED screens, dynamic lights, crowd, original Web Audio track
- `nightAndFinale.js` — Paris Night Walk, Under the Stars overlook, instrumental music, final earrings gift scene
- `memoryBook.js` — "OUR LITTLE MEMORIES" scrapbook, offline keepsake export, graphics quality toggle
- `characterDesigns.js` — Realistic taller articulated 3D rigs for Madiha & Arif
- `flightCinematic.js` — Realistic Kashmir-to-Paris airliner, runway takeoff, banking cloud cruise & Skip Intro
- `ambientAudio.js` — Footsteps, spatial fountain water, breeze, birdsong & Parisian NPC chatter
- `missions.js` — Guided sequential missions (starting with Papeterie Lumière) + 3D directional arrow & door beacons
- `livingParis.js` — Haussmann shutters/chimneys/dormers, flower planters, flying birds, plaza pigeons & NPC conversations
- `PROJECT_STATE.md` — Development log & feature checklist

## Hosting Free on GitHub Pages
1. Create a new **Public** repository on GitHub (e.g., `paris-adventure`).
2. Extract this zip folder, open it, and upload **all files inside it** directly to the root of the repository (make sure `index.html` is at the top level, not inside a subfolder).
3. Click **Commit changes**.
4. Open **Settings → Pages**.
5. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
6. Wait ~1–2 minutes for GitHub to publish your live link (`https://<your-username>.github.io/<repo-name>/`).

## Controls
- **Desktop:** `WASD` / Arrow keys to move, `Shift` to run, `E` to interact, `V` to wave, `M` to open Memories, `Esc` to close overlays, mouse drag to rotate camera, scroll wheel to zoom.
- **Mobile / Android:** Left-thumb virtual joystick to move, right-thumb drag to rotate camera, pinch to zoom, and on-screen tap buttons for entering shops, interacting, letters, night walk, and Memories.

*(Note: Requires an internet connection to load the Three.js module from `unpkg.com`.)*
