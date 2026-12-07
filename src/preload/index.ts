import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { Channel, type ItemCopiedPayload, type ItemFailedPayload } from '../shared/ipc'

// Only what the UI needs is exposed, the renderer never touches ipcRenderer directly.
const api = {
  onItemCopied(callback: (payload: ItemCopiedPayload) => void): void {
    ipcRenderer.on(Channel.ItemCopied, (_: IpcRendererEvent, payload: ItemCopiedPayload) => callback(payload))
  },
  onItemFailed(callback: (payload: ItemFailedPayload) => void): void {
    ipcRenderer.on(Channel.ItemFailed, (_: IpcRendererEvent, payload: ItemFailedPayload) => callback(payload))
  },
  hide(): void {
    ipcRenderer.send(Channel.HideOverlay)
  }
}

export type OverlayApi = typeof api

contextBridge.exposeInMainWorld('overlay', api)
