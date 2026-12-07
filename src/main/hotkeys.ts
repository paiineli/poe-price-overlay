import { uIOhook, UiohookKey, type UiohookKeyboardEvent } from 'uiohook-napi'
import { isGameFocused } from './game-window'

interface Hotkey {
  key: number
  ctrl: boolean
  shift: boolean
  alt: boolean
}

// Phase 1 only has the price check. The key becomes configurable in phase 5.
const PRICE_CHECK_HOTKEY: Hotkey = { key: UiohookKey.D, ctrl: true, shift: false, alt: false }

export function startHotkeys(onPriceCheck: () => void): void {
  // The hook listens to the whole keyboard, so the "game focused" check is what keeps the hotkey
  // from firing in the browser or any other program.
  uIOhook.on('keydown', (event) => {
    if (!matches(event, PRICE_CHECK_HOTKEY)) return
    if (!isGameFocused()) return
    onPriceCheck()
  })

  uIOhook.start()
}

export function stopHotkeys(): void {
  uIOhook.stop()
}

function matches(event: UiohookKeyboardEvent, hotkey: Hotkey): boolean {
  return (
    event.keycode === hotkey.key &&
    event.ctrlKey === hotkey.ctrl &&
    event.shiftKey === hotkey.shift &&
    event.altKey === hotkey.alt
  )
}
