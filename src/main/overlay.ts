import { join } from 'node:path'
import { BrowserWindow, screen } from 'electron'

const WIDTH = 400
const HEIGHT = 520
const CURSOR_OFFSET = 24

let window: BrowserWindow | null = null

export function createOverlay(): BrowserWindow {
  window = new BrowserWindow({
    width: WIDTH,
    height: HEIGHT,
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // 'screen-saver' is the highest level, needed to stay above the game in Windowed Fullscreen.
  window.setAlwaysOnTop(true, 'screen-saver')

  // Clicking outside (back into the game) hides the overlay.
  window.on('blur', () => window?.hide())

  if (process.env['ELECTRON_RENDERER_URL']) {
    window.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    window.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return window
}

/** Shows the overlay next to the cursor, flipping sides when it does not fit on screen. */
export function showAtCursor(): void {
  if (!window) return

  const cursor = screen.getCursorScreenPoint()
  const area = screen.getDisplayNearestPoint(cursor).workArea

  let x = cursor.x + CURSOR_OFFSET
  if (x + WIDTH > area.x + area.width) x = cursor.x - CURSOR_OFFSET - WIDTH

  let y = cursor.y - Math.round(HEIGHT / 3)
  y = Math.max(area.y, Math.min(y, area.y + area.height - HEIGHT))

  window.setBounds({ x: Math.max(area.x, x), y, width: WIDTH, height: HEIGHT })
  window.show()
  window.focus()
}

export function hideOverlay(): void {
  window?.hide()
}

export function sendToOverlay(channel: string, payload: unknown): void {
  window?.webContents.send(channel, payload)
}
