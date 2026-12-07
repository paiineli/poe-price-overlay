import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { Canal, type ItemCopiadoPayload, type ItemFalhouPayload } from '../compartilhado/ipc'

// Só o que a tela usa fica exposto, o renderer nunca toca no ipcRenderer direto.
const api = {
    aoCopiarItem(callback: (payload: ItemCopiadoPayload) => void): void {
        ipcRenderer.on(Canal.ItemCopiado, (_: IpcRendererEvent, payload: ItemCopiadoPayload) => callback(payload))
    },
    aoFalharItem(callback: (payload: ItemFalhouPayload) => void): void {
        ipcRenderer.on(Canal.ItemFalhou, (_: IpcRendererEvent, payload: ItemFalhouPayload) => callback(payload))
    },
    ocultar(): void {
        ipcRenderer.send(Canal.OcultarOverlay)
    }
}

export type OverlayApi = typeof api

contextBridge.exposeInMainWorld('overlay', api)
