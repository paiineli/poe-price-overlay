import koffi from 'koffi'

// Exact window title of the PoE 2 client (Steam and standalone share it).
const GAME_WINDOW_TITLE = 'Path of Exile 2'

const user32 = koffi.load('user32.dll')
const getForegroundWindow = user32.func('void* __stdcall GetForegroundWindow()')
const getWindowTextW = user32.func('int __stdcall GetWindowTextW(void* hWnd, void* lpString, int nMaxCount)')

export function getActiveWindowTitle(): string {
  const handle = getForegroundWindow()
  if (!handle) return ''

  const maxChars = 256
  const buffer = Buffer.alloc(maxChars * 2)
  const length = getWindowTextW(handle, buffer, maxChars) as number
  return buffer.toString('utf16le', 0, length * 2)
}

export function isGameFocused(): boolean {
  return getActiveWindowTitle() === GAME_WINDOW_TITLE
}
