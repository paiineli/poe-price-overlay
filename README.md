<p align="center">
  <b>poe price overlay</b>
</p>

<p align="center">
  price check overlay for path of exile 1 and 2.<br>
  hover an item, press a key, see what it sells for.
</p>

---

**// how it works**

with the game focused, `ctrl+d` (or the hotkey picked in the settings) sends a single `ctrl+alt+c` to the client, reads the item text the game puts in the clipboard, and opens a small window next to the cursor. the clipboard goes back to whatever was there before.

```
ctrl+d → focused window check → ctrl+alt+c → clipboard → item reader → overlay
```

the game is detected by the window title, so the same hotkey works in `Path of Exile` and `Path of Exile 2` with nothing to configure.

**// what it does not do**

- **no memory reading and no screen reading.** the only input is the text the game itself copies
- **one key press, one action.** the hotkey sends exactly one `ctrl+alt+c`, which is what ggg allows third party tools to do. the alt asks the game for the advanced text, with tiers
- **no hotkey outside the game.** the keyboard hook listens everywhere, so every press is checked against the focused window first, and `ctrl+d` in a browser stays a bookmark

**// the item reader**

the copied text is split into blocks by the game's `--------` lines and read into one typed object: rarity, name, base, properties, requirements, sockets and links, item level, modifiers, influences and flags.

- **block order is the rule.** both games print properties and requirements before `Item Level` and modifiers after it, which is what tells a property block from a modifier block without a list of every property name
- **flavour text is dropped.** unique items end with a block that reads like a modifier, and it is always the last one
- **usage hints are dropped.** "travel to this map..." and "right click to drink..." are sentences, and modifiers never end with a period
- **the advanced text is the default.** `ctrl+alt+c` makes the game add a `{ Prefix Modifier "Athlete's" (Tier: 2) }` header to each mod and the tier range after each value. the header gives prefix, suffix, tier and crafted for free, the range is dropped before matching. the plain `ctrl+c` text still reads the same way
- **every modifier keeps a template.** `+68 to maximum Life` becomes `+# to maximum Life` with `[68]`, the shape the trade api uses for its stats
- **each test case is a copied item.** real items go into `test/itens/` as plain text files, one per item, so a reported bug becomes a test by pasting it

**// the price check**

the reader's output becomes a query for the official trade api, `/api/trade` for poe 1 and `/api/trade2` for poe 2. one search and one fetch per check, the ten cheapest online listings shown in the overlay.

- **uniques are searched by name**, plus corruption, links and map tier where they apply. their numbers rarely move the price
- **rares and magic items are searched by base and modifiers.** each modifier becomes a filter at 90% of its value, so one point of difference does not empty the search. small values keep their own number, a `+1 to level of socketed gems` stays at 1
- **the search runs on its own.** it starts when the overlay opens, and toggling a filter or changing a minimum runs it again after a short pause. no button
- **item properties are filters too.** links, influences, corruption, quality and item level show up as chips on the item, on or off depending on what moves the price of that kind of item
- **two line mods are one filter.** "grants immunity to bleeding..." and "...corrupted blood" are a single stat on the trade, and the pair is matched before each line alone
- **each listing copies its whisper.** the message for the seller goes to the clipboard, ready to paste in the game chat. the app never types in the game
- **implicit and crafted modifiers start off.** the implicit comes with the base, and a crafted mod is something the buyer can put back on the bench
- **rate limits are read, not guessed.** every response carries the current `X-Rate-Limit-Ip` rules and the client paces itself against them. a short wait is absorbed, a long one becomes a message on screen instead of a frozen window
- **trade data is cached for a day** (stats, bases, leagues). when the api is down the last good copy is used, the app grows stale instead of going blank
- **the league is picked on its own**, the current challenge league on pc, unless another one is chosen in the settings

**// poe.ninja**

anything priced by name skips the trade search: currency, fragments, divination cards, essences, runes, omens, uncut gems and the rest of what poe.ninja tracks for each game.

- **one table per game and league**, built from every category poe.ninja exposes and kept for fifteen minutes. a category that fails is skipped, the rest still answers
- **magic, rare and unique items never go through it.** their price depends on modifiers, so they always reach the trade
- **the price is shown in the unit players think in.** divines once the value passes one, otherwise chaos on poe 1 and exalted on poe 2, with the other unit beside it and the whole stack's worth below
- **the trade stays one click away.** the ninja price is an average, so the listings can still be checked before buying or selling
- **a miss falls back to the trade**, a white base or a poe 1 gem just runs the normal search

**// the overlay**

three tabs, a header and a footer, in a black and gold palette that sits well over the game.

- **item**, the price check above
- **currency**, the day's exchange (`1 div = 210 c`) and the usual trade currencies, from poe.ninja, for either game
- **history**, the last twenty checks with the price found. a click opens the item again without copying it
- **pin** keeps the window on screen while clicking back in the game, and stops it from jumping to the cursor on every item
- the footer keeps the exchange rate and the credits in sight

**// settings**

a click on the tray icon or the gear in the overlay opens them. everything is saved to `configuracoes.json` in the app data folder and applies on the next check, no restart.

- **league per game.** "automatic" follows the current challenge league, so a new league needs no change. a pinned league that ends falls back to automatic
- **hotkey.** a letter or number needs `ctrl` or `alt` with it, otherwise typing in the chat would trigger checks. `ctrl+c` is refused, it is close to the key the app sends
- **modifier minimum.** the percentage of each value used as the trade filter, 50 to 100
- **start with windows**, installed version only

**// installing**

grab the latest build from [releases](https://github.com/paiineli/poe-price-overlay/releases).

- **setup** installs for the current user, no admin prompt, and updates itself in the background. a new version is installed when the app closes, never in the middle of a map
- **portable** is a single exe that runs from anywhere and shares the settings with the setup. it does not update itself

windows smartscreen may warn on the first run, the builds are not code signed.

**// roadmap**

- [x] skeleton, global hotkey and item capture
- [x] item reader for both games
- [x] trade search and price list
- [x] currency, rune and card prices from poe.ninja
- [x] settings, installer and auto update

**// running it**

windows 10 or 11, node 22 or newer. the game must run in **windowed fullscreen**, exclusive fullscreen draws over every overlay.

```bash
npm install
npm run dev        # app with hot reload
npm test           # item reader tests
npm run typecheck
npm run build
npm run dist       # installer and portable exe in release/
```

a `v*` tag pushed to github builds both on actions and attaches them to a draft release.

without the game open, the tray icon menu has a sample item for each game. `EXEMPLO_AO_ABRIR=poe1-moeda npm run dev` opens one on start (`poe1-raro`, `poe1-avancado`, `poe1-moeda`, `poe2-raro`, `poe2-moeda`). `moedas`, `historico` and `configuracoes` open that screen instead.

**// stack**

`Electron` · `TypeScript` · `Vue 3` · `electron-vite` · `Vitest`<br>
`uiohook-napi` · `koffi` · `electron-builder` · `electron-updater`

---

<p align="center">
  <sub>built by <a href="https://github.com/paiineli">paiineli</a>. not affiliated with grinding gear games.</sub>
</p>
