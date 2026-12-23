# Propose a gameplay change

Fork this repo on GitHub. Clone your fork and branch from the latest main.

```sh
git clone https://github.com/YOUR-USERNAME/Beacon-Island.git
cd Beacon-Island
git switch -c feature/team-combo
npm ci --ignore-scripts
npm test
npm start
```

Open http://127.0.0.1:4190 in two tabs. Edit files, restart the server and refresh both tabs after a change.

- Change gameplay in `game/world.mjs`. For example, add a combo bonus when two different players deliver within three seconds. Decide when the combo resets and test a repeated delivery by the same player.
- Keep input validation and simulation timing in `game/sync.mjs`. Never trust a player-supplied score, position or elapsed time.
- Build effects and artwork in `web/art.js`, the HUD in `web/game.js` and layout in `web/index.html` and `web/style.css`.
- Cover the rule and at least one edge case in `tests/`. Gameplay tests use the Node standard library. Keep changes focused. Include original artwork or provide credits and permission details.

Run `npm test`, commit your changes, push your branch to your fork and open a pull request targeting `tiberiusnero560/Beacon-Island:main`. Describe how to play the feature, expected behavior, multiplayer impact and test results. Include a clip or screenshot for visual changes.

Tests run in disposable GitHub-hosted runners. A maintainer reviews changes and publishes approved builds separately. No pull request has deployment credentials. Never include secrets, personal information or private logs.
