import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import type { Configuracoes, LigasDoJogo } from '../compartilhado/configuracoes'
import { Canal, type ItemCopiadoPayload, type ItemFalhouPayload, type Pagina, type ProgressoAtualizacao, type Sobre } from '../compartilhado/ipc'
import type { Item } from '../compartilhado/item'
import type { Jogo } from '../compartilhado/jogo'
import type { Mercado } from '../compartilhado/ninja'
import type { Resultado } from '../compartilhado/resultado'
import type { ConsultaPreparada, PedidoBusca, ResultadoBusca, SituacaoLimite } from '../compartilhado/trade'

// Só o que a tela usa fica exposto, o renderer nunca toca no ipcRenderer direto.
const api = {
    aoCopiarItem(callback: (payload: ItemCopiadoPayload) => void): void {
        ipcRenderer.on(Canal.ItemCopiado, (_: IpcRendererEvent, payload: ItemCopiadoPayload) => callback(payload))
    },
    aoFalharItem(callback: (payload: ItemFalhouPayload) => void): void {
        ipcRenderer.on(Canal.ItemFalhou, (_: IpcRendererEvent, payload: ItemFalhouPayload) => callback(payload))
    },
    aoMostrarPagina(callback: (pagina: Pagina) => void): void {
        ipcRenderer.on(Canal.MostrarPagina, (_: IpcRendererEvent, pagina: Pagina) => callback(pagina))
    },
    ocultar(): void {
        ipcRenderer.send(Canal.OcultarJanela)
    },
    minimizar(): void {
        ipcRenderer.send(Canal.MinimizarJanela)
    },
    prepararConsulta(jogo: Jogo, item: Item): Promise<Resultado<ConsultaPreparada>> {
        return ipcRenderer.invoke(Canal.PrepararConsulta, jogo, item)
    },
    buscarPrecos(pedido: PedidoBusca): Promise<Resultado<ResultadoBusca>> {
        return ipcRenderer.invoke(Canal.BuscarPrecos, pedido)
    },
    obterLimiteTrade(): Promise<SituacaoLimite> {
        return ipcRenderer.invoke(Canal.ObterLimiteTrade)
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
    aoProgressoAtualizacao(callback: (progresso: ProgressoAtualizacao) => void): void {
        ipcRenderer.on(Canal.ProgressoAtualizacao, (_: IpcRendererEvent, progresso: ProgressoAtualizacao) => callback(progresso))
    },
    obterConfiguracoes(): Promise<Configuracoes> {
        return ipcRenderer.invoke(Canal.ObterConfiguracoes)
    },
    salvarConfiguracoes(configuracoes: Configuracoes): Promise<void> {
        return ipcRenderer.invoke(Canal.SalvarConfiguracoes, configuracoes)
    },
    listarLigas(jogo: Jogo): Promise<Resultado<LigasDoJogo>> {
        return ipcRenderer.invoke(Canal.ListarLigas, jogo)
    }
}

export type OverlayApi = typeof api

contextBridge.exposeInMainWorld('overlay', api)
