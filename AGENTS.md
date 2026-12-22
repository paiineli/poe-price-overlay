# Run

- `npm run dev`: app with hot reload. `EXEMPLO_AO_ABRIR=poe1-raro npm run dev` opens a sample item without the game.
- `npm run typecheck && npm test && npm run build`: run it once when done.

# Rules

- Code is in Brazilian Portuguese: identifiers, files, CSS classes, comments, logs, commits. No accents in identifiers. Only README, AGENTS.md and the GitHub About are in English.
- Game terms stay as the game writes them (`Rare`, `Item Level`), our own fields are Portuguese (`raridade`, `nivelItem`).
- No inline CSS or JS. Styles live in each component's `<style scoped>`, shared ones in `src/renderer/src/estilos/`, colors as tokens in `tokens.css`.
- Avoid comments. Only when code does not describe; 1 line, why not how.
- Tests are the exception. Prove a change by running it. Every item reader bug still becomes a copied item in `test/itens/<jogo>/` and a case in `test/ler-item.test.ts`.
- MIT license, in `LICENSE`.
- Naming: `kebab-case.ts`, Vue components `PascalCase.vue`, camelCase functions, PascalCase types, UPPER_SNAKE module constants.
- Domain rules (item reader, trade, poe.ninja, settings, release) are in `docs/regras.md`. Read it before touching those areas.

# Footguns

- The hotkey sends exactly one `Ctrl+Alt+C`. No macros, no reading game memory or the screen.
- Ignoring the trade's `X-Rate-Limit-Ip` headers gets every user's IP blocked. Never retry before `Retry-After`.
- Vue reactive objects do not cross IPC: wrap them with `paraIpc` before `invoke`.
- New native packages must be allowed one by one in `allowScripts` of `package.json`, like `uiohook-napi` and `koffi`.
- A pushed `v*` tag publishes a release that reaches every user through auto update.
- Windows only: the game is found by its window title through `user32.dll`.
