import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import type { Configuracoes, LigasDoJogo } from '../compartilhado/configuracoes'
import { Canal, type Aba, type ItemCopiadoPayload, type ItemFalhouPayload, type Sobre } from '../compartilhado/ipc'
import type { Item } from '../compartilhado/item'
import type { Jogo } from '../compartilhado/jogo'
import type { Mercado } from '../compartilhado/ninja'
import type { Resultado } from '../compartilhado/resultado'
import type { ConsultaPreparada, PedidoBusca, ResultadoBusca } from '../compartilhado/trade'

// Só o que a tela usa fica exposto, o renderer nunca toca no ipcRenderer direto.
const api = {
    aoCopiarItem(callback: (payload: ItemCopiadoPayload) => void): void {
        ipcRenderer.on(Canal.ItemCopiado, (_: IpcRendererEvent, payload: ItemCopiadoPayload) => callback(payload))
    },
    aoFalharItem(callback: (payload: ItemFalhouPayload) => void): void {
        ipcRenderer.on(Canal.ItemFalhou, (_: IpcRendererEvent, payload: ItemFalhouPayload) => callback(payload))
    },
    aoMostrarAba(callback: (aba: Aba) => void): void {
        ipcRenderer.on(Canal.MostrarAba, (_: IpcRendererEvent, aba: Aba) => callback(aba))
    },
    ocultar(): void {
        ipcRenderer.send(Canal.OcultarOverlay)
    },
    fixar(valor: boolean): void {
        ipcRenderer.send(Canal.FixarOverlay, valor)
    },
    prepararConsulta(jogo: Jogo, item: Item): Promise<Resultado<ConsultaPreparada>> {
        return ipcRenderer.invoke(Canal.PrepararConsulta, jogo, item)
    },
    buscarPrecos(pedido: PedidoBusca): Promise<Resultado<ResultadoBusca>> {
        return ipcRenderer.invoke(Canal.BuscarPrecos, pedido)
    },
    obterMercado(jogo: Jogo): Promise<Resultado<Mercado>> {
        return ipcRenderer.invoke(Canal.ObterMercado, jogo)
    },
    abrirLink(endereco: string): void {
        ipcRenderer.send(Canal.AbrirLink, endereco)
    },
    copiarTexto(texto: string): void {
        ipcRenderer.send(Canal.CopiarTexto, texto)
    },
    obterSobre(): Promise<Sobre> {
        return ipcRenderer.invoke(Canal.ObterSobre)
    },
    instalarAtualizacao(): void {
        ipcRenderer.send(Canal.InstalarAtualizacao)
    },
    abrirConfiguracoes(): void {
        ipcRenderer.send(Canal.AbrirConfiguracoes)
    },
    obterConfiguracoes(): Promise<Configuracoes> {
        return ipcRenderer.invoke(Canal.ObterConfiguracoes)
    },
    salvarConfiguracoes(configuracoes: Configuracoes): Promise<void> {
        return ipcRenderer.invoke(Canal.SalvarConfiguracoes, configuracoes)
    },
    listarLigas(jogo: Jogo): Promise<Resultado<LigasDoJogo>> {
        return ipcRenderer.invoke(Canal.ListarLigas, jogo)
    },
    fecharConfiguracoes(): void {
        ipcRenderer.send(Canal.FecharConfiguracoes)
    }
}

export type OverlayApi = typeof api

contextBridge.exposeInMainWorld('overlay', api)
