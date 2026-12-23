# Beacon Island

[Play the community build](https://beacon-island-coop.vivaciousnook1024.chatgpt.site) · [Contribute a feature](CONTRIBUTING.md)

Work together to bring crystals back to the beacon before the timer ends. Use WASD, arrow keys, or tap a destination. The shared playtest has one island with 20 seats. Scores belong to the current session.

## Run locally

Install Node 26 and run these commands from a trusted checkout.

```sh
npm ci --ignore-scripts
npm test
npm start
```

Open http://127.0.0.1:4190 in two browser tabs to test co-op. The local server uses memory. The hosted game uses versioned database writes. Both use the same movement, pickups and scoring rules.

Aqua Crystal is a recolor by tiberiusnero560 of Moon Crystal by Beacon crew, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Phaser and the fonts are installed from npm. Asset licensing does not grant rights to third-party contributions.
