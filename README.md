<h1 align="center">
  <img src="docs/assets/icon.png" alt="PoE Price Overlay" width="64" valign="middle" /> PoE Price Overlay
</h1>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-08C?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Electron-08C?style=flat&logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/Vue_3-08C?style=flat&logo=vuedotjs&logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/Windows-4493F8?style=flat-square" alt="Platform: Windows" />
  <img src="https://img.shields.io/badge/Path_of_Exile-1_%26_2-4493F8?style=flat-square" alt="Path of Exile 1 and 2" />
</p>

<p align="center">
  <sub>English · <a href="docs/readme/README.pt.md">Português</a></sub>
</p>

<h2 align="center">Know what it's worth before you vendor it.</h2>

<p align="center">
  PoE Price Overlay prices any Path of Exile 1 or 2 item from one hotkey. Hover the item, press <code>Ctrl+D</code>, and the cheapest trade listings or the poe.ninja rate open next to your inventory. It only reads the text the game copies, so it plays by GGG's rules.
</p>

<h3 align="center"><a href="https://github.com/paiineli/poe-price-overlay/releases/latest"><ins>Download for Windows</ins></a> &nbsp;·&nbsp; <a href="#getting-started"><ins>Get started →</ins></a></h3>

<p align="center">
  <!-- TODO: capture the app open on the left half of the screen over the game, with a rare item and its listings -->
  <img src="docs/assets/readme-hero.png" alt="PoE Price Overlay open beside the game, showing a rare body armour, its modifier filters and the twenty cheapest trade listings" width="960" />
</p>

## Features

<table>
<tr>
<td width="50%" valign="middle">

### One key, one price

`Ctrl+D` sends a single `Ctrl+Alt+C` to the game, reads the item, and opens the app on the left half of the screen without stealing focus. The next press swaps the item in place.

</td>
<td>
<!-- TODO: capture the hotkey flow, item hovered in game then the app opening beside the inventory -->
<img src="docs/assets/readme-features/price-check.gif" alt="An item hovered in the game and the app opening on the left with its price" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Filters you control

Every modifier becomes a filter at 90% of its value, with tier and prefix or suffix from the advanced text. Nothing reaches the trade until you click search, and the rate limit sits on screen.

</td>
<td>
<!-- TODO: capture the price check page with modifier filters, item chips and the rate limit bar -->
<img src="docs/assets/readme-features/filters.png" alt="Modifier filters with tier badges, min and max fields, and the trade rate limit bar under the search button" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Bulk ratios, the way the exchange shows them

Currency, fragments, cards and runes skip the trade and get the poe.ninja rate as a Currency Exchange ratio: `17.6 : 1 c` for cheap items, `1 : 211 c` for a divine.

</td>
<td>
<!-- TODO: capture the bulk page with a copied currency item and the day's ratio table -->
<img src="docs/assets/readme-features/bulk.png" alt="Bulk page showing what you want and what you pay for a copied currency, next to the day's ratio table" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### The day's market at a glance

The currency page shows the big exchange (`1 div = 211 c`) and what the expensive orbs are worth, for either game, in the league you play.

</td>
<td>
<!-- TODO: capture the currency page for PoE 1 -->
<img src="docs/assets/readme-features/currency.png" alt="Currency page with the divine to chaos rate and a table of expensive currencies" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### History without a second search

The last thirty checks stay on the history page with the price found. A click reopens the item with its filters and listings, no trade request spent.

</td>
<td>
<!-- TODO: capture the history page with a few checked items -->
<img src="docs/assets/readme-features/history.png" alt="History page listing recently checked items with game, price and time" />
</td>
</tr>
</table>

**Also in the box:**

- **Rules first**: no memory reading, no screen reading, and the hotkey stays quiet outside the game, so `Ctrl+D` in a browser is still a bookmark.
- **Rate limits read, not guessed**: every response's `X-Rate-Limit-Ip` rules pace the client, and a long wait becomes a message instead of a frozen window.
- **Whisper on the clipboard**: each listing copies the seller message, ready to paste in chat. The app never types in the game.
- **League on autopilot**: the current challenge league is picked for you, and a chosen league that ends falls back to it.
- **Trade data cached for a day**: stats, bases and leagues survive an API outage.
- **Updates itself**: a new version found on launch downloads in a small window and restarts the app. No admin prompt.

---

## Built with

<kbd><img src="https://cdn.simpleicons.org/electron" width="16" valign="middle" /> Electron</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/typescript" width="16" valign="middle" /> TypeScript</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/vuedotjs" width="16" valign="middle" /> Vue 3</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/vite" width="16" valign="middle" /> electron-vite</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/vitest" width="16" valign="middle" /> Vitest</kbd>

## Getting started

Grab the installer from [releases](https://github.com/paiineli/poe-price-overlay/releases/latest) and run it. It installs for the current user and keeps itself updated. SmartScreen may warn on the first run, the builds are not code signed.

Run the game in **windowed fullscreen**, exclusive fullscreen draws over every overlay. Then hover an item and press `Ctrl+D`. The hotkey, league and modifier minimum live on the settings page.

To run from source you need Windows 10 or 11 and Node 22 or newer:

```bash
npm install
npm run dev
```

## Development

```
src/main/           hotkey, item copy, game window, trade and poe.ninja clients
src/preload/        bridge that exposes window.overlay to the UI
src/renderer/       Vue 3 app
src/compartilhado/  item reader, trade query builder, shared types
test/itens/         one copied item per .txt, split by game
```

```bash
npm test            # item reader, trade and poe.ninja tests
npm run typecheck
npm run dist        # installer in release/
```

Without the game open, the tray menu has a sample item for each game. `EXEMPLO_AO_ABRIR=poe1-moeda npm run dev` opens one on start (`poe1-raro`, `poe1-avancado`, `poe1-moeda`, `poe2-raro`, `poe2-moeda`), or a page (`bulk`, `moedas`, `historico`, `configuracoes`). A pushed `v*` tag builds the installer on GitHub Actions and publishes the release.

<p align="center">
  <sub>Not affiliated with or endorsed by Grinding Gear Games.</sub>
</p>
