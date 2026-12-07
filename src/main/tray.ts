import { join } from 'node:path'
import { app, Menu, nativeImage, Tray } from 'electron'

interface TrayActions {
  testWithSample: () => void
}

// Keeps the reference alive, otherwise the garbage collector removes the tray icon.
let tray: Tray | null = null

export function createTray(actions: TrayActions): void {
  const icon = nativeImage.createFromPath(resourcePath('tray.png'))
  tray = new Tray(icon)
  tray.setToolTip('PoE Price Overlay')
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'PoE Price Overlay', enabled: false },
      { type: 'separator' },
      { label: 'Test with sample item', click: actions.testWithSample },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() }
    ])
  )
}

function resourcePath(file: string): string {
  return app.isPackaged ? join(process.resourcesPath, file) : join(__dirname, '../../resources', file)
}
