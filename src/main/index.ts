import { app, ipcMain, shell } from 'electron'
import { Canal, type ItemCopiadoPayload, type ItemFalhouPayload } from '@compartilhado/ipc'
import { ErroLeituraItem, lerItem, type Item } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import type { PedidoBusca } from '@compartilhado/trade'
import { iniciarAtalhos, pararAtalhos } from './atalhos'
import { criarBandeja } from './bandeja'
import { copiarItemSobCursor } from './copiar-item'
import { ITENS_EXEMPLO } from './itens-exemplo'
import { criarOverlay, enviarParaOverlay, mostrarNoCursor, ocultarOverlay } from './overlay'
import { buscarPrecos, prepararConsulta } from './trade/consultar-preco'

// O overlay só abre página do próprio trade, nunca um endereço qualquer vindo da tela.
const ORIGEM_PERMITIDA = 'https://www.pathofexile.com/'

// Duas instâncias registrariam o hook de teclado duas vezes e mandariam Ctrl+C em dobro.
if (!app.requestSingleInstanceLock()) {
    app.quit()
} else {
    app.whenReady().then(iniciar)
}

function iniciar(): void {
    criarOverlay()
    criarBandeja({ testarComExemplo: (exemplo) => exibirItem(exemplo.jogo, exemplo.texto) })
    iniciarAtalhos(consultarPreco)

    ipcMain.on(Canal.OcultarOverlay, () => ocultarOverlay())
    ipcMain.handle(Canal.PrepararConsulta, (_, jogo: Jogo, item: Item) => prepararConsulta(jogo, item))
    ipcMain.handle(Canal.BuscarPrecos, (_, pedido: PedidoBusca) => buscarPrecos(pedido))
    ipcMain.on(Canal.AbrirNoSite, (_, endereco: string) => {
        if (endereco.startsWith(ORIGEM_PERMITIDA)) shell.openExternal(endereco)
    })

    // Só em desenvolvimento, abre o item de exemplo na subida para testar sem jogo e sem clicar na bandeja.
    const exemplo = ITENS_EXEMPLO.find((candidato) => candidato.chave === process.env['EXEMPLO_AO_ABRIR'])
    if (!app.isPackaged && exemplo) exibirItem(exemplo.jogo, exemplo.texto)
}

// Segurar ou repetir o atalho rápido dispararia cópias sobrepostas.
let consultaEmAndamento = false

async function consultarPreco(jogo: Jogo): Promise<void> {
    if (consultaEmAndamento) return
    consultaEmAndamento = true

    try {
        const texto = await copiarItemSobCursor()
        if (texto) {
            await exibirItem(jogo, texto)
        } else {
            const payload: ItemFalhouPayload = { motivo: 'Nenhum item sob o cursor.' }
            await enviarParaOverlay(Canal.ItemFalhou, payload)
            mostrarNoCursor()
        }
    } finally {
        consultaEmAndamento = false
    }
}

async function exibirItem(jogo: Jogo, texto: string): Promise<void> {
    const payload: ItemCopiadoPayload = { jogo, texto, item: null, erroLeitura: null }

    try {
        payload.item = lerItem(texto)
    } catch (erro) {
        if (!(erro instanceof ErroLeituraItem)) throw erro
        payload.erroLeitura = erro.message
    }

    await enviarParaOverlay(Canal.ItemCopiado, payload)
    mostrarNoCursor()
}

// App de bandeja, fechar o overlay não encerra o programa.
app.on('window-all-closed', () => {})

app.on('will-quit', () => pararAtalhos())
