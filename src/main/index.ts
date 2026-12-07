import { app, ipcMain } from 'electron'
import { Canal, type ItemCopiadoPayload, type ItemFalhouPayload } from '@compartilhado/ipc'
import { ErroLeituraItem, lerItem } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import { iniciarAtalhos, pararAtalhos } from './atalhos'
import { criarBandeja } from './bandeja'
import { copiarItemSobCursor } from './copiar-item'
import { ITENS_EXEMPLO } from './itens-exemplo'
import { criarOverlay, enviarParaOverlay, mostrarNoCursor, ocultarOverlay } from './overlay'

// Duas instâncias registrariam o hook de teclado duas vezes e mandariam Ctrl+C em dobro.
if (!app.requestSingleInstanceLock()) {
    app.quit()
} else {
    app.whenReady().then(iniciar)
}

function iniciar(): void {
    criarOverlay()
    criarBandeja({ testarComExemplo: (jogo) => exibirItem(jogo, ITENS_EXEMPLO[jogo]) })
    iniciarAtalhos(consultarPreco)

    ipcMain.on(Canal.OcultarOverlay, () => ocultarOverlay())
}

// Segurar ou repetir o atalho rápido dispararia cópias sobrepostas.
let consultaEmAndamento = false

async function consultarPreco(jogo: Jogo): Promise<void> {
    if (consultaEmAndamento) return
    consultaEmAndamento = true

    try {
        const texto = await copiarItemSobCursor()
        if (texto) {
            exibirItem(jogo, texto)
        } else {
            const payload: ItemFalhouPayload = { motivo: 'Nenhum item sob o cursor.' }
            enviarParaOverlay(Canal.ItemFalhou, payload)
            mostrarNoCursor()
        }
    } finally {
        consultaEmAndamento = false
    }
}

function exibirItem(jogo: Jogo, texto: string): void {
    const payload: ItemCopiadoPayload = { jogo, texto, item: null, erroLeitura: null }

    try {
        payload.item = lerItem(texto)
    } catch (erro) {
        if (!(erro instanceof ErroLeituraItem)) throw erro
        payload.erroLeitura = erro.message
    }

    enviarParaOverlay(Canal.ItemCopiado, payload)
    mostrarNoCursor()
}

// App de bandeja, fechar o overlay não encerra o programa.
app.on('window-all-closed', () => {})

app.on('will-quit', () => pararAtalhos())
