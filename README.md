<p align="center">
  <b>poe price overlay</b>
</p>

<p align="center">
  price check overlay for path of exile 1 and 2.<br>
  hover an item, press a key, see what it sells for.
</p>

---

**// how it works**

with the game focused, `ctrl+d` sends a single `ctrl+c` to the client, reads the item text the game puts in the clipboard, and opens a small window next to the cursor. the clipboard goes back to whatever was there before.

```
ctrl+d → focused window check → ctrl+c → clipboard → item reader → overlay
```

the game is detected by the window title, so the same hotkey works in `Path of Exile` and `Path of Exile 2` with nothing to configure.

**// what it does not do**

- **no memory reading and no screen reading.** the only input is the text the game itself copies
- **one key press, one action.** the hotkey sends exactly one `ctrl+c`, which is what ggg allows third party tools to do
- **no hotkey outside the game.** the keyboard hook listens everywhere, so every press is checked against the focused window first, and `ctrl+d` in a browser stays a bookmark

**// the item reader**

the copied text is split into blocks by the game's `--------` lines and read into one typed object: rarity, name, base, properties, requirements, sockets and links, item level, modifiers, influences and flags.

- **block order is the rule.** both games print properties and requirements before `Item Level` and modifiers after it, which is what tells a property block from a modifier block without a list of every property name
- **flavour text is dropped.** unique items end with a block that reads like a modifier, and it is always the last one
- **usage hints are dropped.** "travel to this map..." and "right click to drink..." are sentences, and modifiers never end with a period
- **every modifier keeps a template.** `+68 to maximum Life` becomes `+# to maximum Life` with `[68]`, the shape the trade api uses for its stats
- **each test case is a copied item.** real items go into `test/itens/` as plain text files, one per item, so a reported bug becomes a test by pasting it

**// roadmap**

- [x] skeleton, global hotkey and item capture
- [x] item reader for both games
- [ ] trade search and price list
- [ ] currency, rune and card prices from poe.ninja
- [ ] settings, installer and auto update

**// running it**

windows 10 or 11, node 22 or newer. the game must run in **windowed fullscreen**, exclusive fullscreen draws over every overlay.

```bash
npm install
npm run dev        # app with hot reload
npm test           # item reader tests
npm run typecheck
npm run build
```

without the game open, the tray icon menu has a sample item for each game.

**// stack**

`Electron` · `TypeScript` · `Vue 3` · `electron-vite` · `Vitest`<br>
`uiohook-napi` · `koffi`

---

<p align="center">
  <sub>built by <a href="https://github.com/paiineli">paiineli</a>. not affiliated with grinding gear games.</sub>
</p>
