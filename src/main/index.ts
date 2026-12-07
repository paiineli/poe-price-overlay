import { app, ipcMain } from 'electron'
import { Channel, type ItemCopiedPayload, type ItemFailedPayload } from '@shared/ipc'
import { copyItemUnderCursor } from './copy-item'
import { startHotkeys, stopHotkeys } from './hotkeys'
import { createOverlay, hideOverlay, sendToOverlay, showAtCursor } from './overlay'
import { SAMPLE_ITEM } from './sample-item'
import { createTray } from './tray'

// Two instances would register the keyboard hook twice and send Ctrl+C twice.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.whenReady().then(start)
}

function start(): void {
  createOverlay()
  createTray({ testWithSample: () => showItem(SAMPLE_ITEM) })
  startHotkeys(runPriceCheck)

  ipcMain.on(Channel.HideOverlay, () => hideOverlay())
}

// Prevents overlapping runs when the user holds or repeats the hotkey quickly.
let priceCheckRunning = false

async function runPriceCheck(): Promise<void> {
  if (priceCheckRunning) return
  priceCheckRunning = true

  try {
    const text = await copyItemUnderCursor()
    if (text) {
      showItem(text)
    } else {
      const payload: ItemFailedPayload = { reason: 'No item under the cursor.' }
      sendToOverlay(Channel.ItemFailed, payload)
      showAtCursor()
    }
  } finally {
    priceCheckRunning = false
  }
}

function showItem(text: string): void {
  const payload: ItemCopiedPayload = { text }
  sendToOverlay(Channel.ItemCopied, payload)
  showAtCursor()
}

// Tray app, closing the overlay window does not quit the program.
app.on('window-all-closed', () => {})

app.on('will-quit', () => stopHotkeys())
