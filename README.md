# PoE Price Overlay

Market price overlay for Path of Exile 2. Hover an item in game, press **Ctrl+D** and see trade prices in a
small window next to the cursor.

> Work in progress. The current phase captures the item and shows its copied text.

## How it works

1. With the game focused, Ctrl+D sends a single Ctrl+C to the game (one key press, one action).
2. The item text is read from the clipboard, which is then restored to its previous content.
3. The overlay opens next to the cursor. Esc or clicking back into the game closes it.

The app never reads game memory or the screen.

## Requirements

- Windows 10 or 11.
- Game running in **Windowed Fullscreen** (exclusive fullscreen does not allow overlays).
- English game client.

## Development

Requires Node.js 22 or newer.

```bash
npm install
npm run dev        # run the app in development mode
npm run typecheck  # type checking
npm test           # unit tests
npm run build      # production build into out/
```

Without the game running, use **Test with sample item** from the tray icon menu.

### Structure

```
src/
  main/        main process (hotkeys, item copy, overlay window, tray)
  preload/     safe bridge between main and the UI
  renderer/    Vue 3 UI
  shared/      code shared by main and renderer
resources/     icons
```

## Roadmap

- [x] Phase 1, skeleton, global hotkey and item capture
- [ ] Phase 2, item text parser
- [ ] Phase 3, trade search and price list
- [ ] Phase 4, currency and rune prices from poe.ninja
- [ ] Phase 5, settings, installer and auto update
