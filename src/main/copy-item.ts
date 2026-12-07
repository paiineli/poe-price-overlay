import { clipboard } from 'electron'
import { uIOhook, UiohookKey } from 'uiohook-napi'

const TIMEOUT_MS = 500
const POLL_INTERVAL_MS = 20

// Every item copied from PoE 2 starts with this line, which tells item text apart from anything else.
const ITEM_TEXT_PREFIX = 'Item Class:'

/**
 * Sends a single Ctrl+C to the game (one key press, one action, as GGG allows) and waits for the item
 * text to show up in the clipboard. The previous clipboard content is restored at the end so whatever
 * the user had copied is not lost.
 */
export async function copyItemUnderCursor(): Promise<string | null> {
  const previousContent = await clipboard.readText()
  clipboard.clear()

  uIOhook.keyTap(UiohookKey.C, [UiohookKey.Ctrl])

  try {
    const start = Date.now()
    while (Date.now() - start < TIMEOUT_MS) {
      await delay(POLL_INTERVAL_MS)
      const text = await clipboard.readText()
      if (text.startsWith(ITEM_TEXT_PREFIX)) return text
    }
    return null
  } finally {
    await clipboard.writeText(previousContent)
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
