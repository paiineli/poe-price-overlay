import { app, ipcMain, shell } from 'electron'
import { UiohookKey } from 'uiohook-napi'
import { CONFIGURACOES_PADRAO, type Configuracoes } from '@compartilhado/configuracoes'
import { Canal, type ItemCopiadoPayload, type ItemFalhouPayload } from '@compartilhado/ipc'
import { ErroLeituraItem, lerItem, type Item } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import type { PedidoBusca } from '@compartilhado/trade'
import { iniciarAtalhos, pararAtalhos } from './atalhos'
import { iniciarAtualizacaoAutomatica } from './atualizacao'
import { criarBandeja } from './bandeja'
import { aplicarInicioComWindows, carregarConfiguracoes, obterConfiguracoes, salvarConfiguracoes } from './configuracoes'
import { copiarItemSobCursor } from './copiar-item'
import { ITENS_EXEMPLO } from './itens-exemplo'
import { abrirConfiguracoes, fecharConfiguracoes } from './janela-configuracoes'
import { criarOverlay, enviarParaOverlay, mostrarNoCursor, ocultarOverlay } from './overlay'
import { buscarPrecos, listarLigasDoJogo, prepararConsulta } from './trade/consultar-preco'

// O overlay só abre página do próprio trade, nunca um endereço qualquer vindo da tela.
const ORIGEM_PERMITIDA = 'https://www.pathofexile.com/'

// Duas instâncias registrariam o hook de teclado duas vezes e mandariam Ctrl+C em dobro.
if (!app.requestSingleInstanceLock()) {
    app.quit()
} else {
    app.whenReady().then(iniciar)
    // Abrir o app de novo com ele já na bandeja mostra as configurações, que é o que a pessoa procurava.
    app.on('second-instance', () => abrirConfiguracoes())
}

function iniciar(): void {
    carregarConfiguracoes()
    aplicarInicioComWindows()

    criarOverlay()
    criarBandeja({ testarComExemplo: (exemplo) => exibirItem(exemplo.jogo, exemplo.texto), abrirConfiguracoes })
    iniciarAtalhos(consultarPreco)
    iniciarAtualizacaoAutomatica()

    ipcMain.on(Canal.OcultarOverlay, () => ocultarOverlay())
    ipcMain.handle(Canal.PrepararConsulta, (_, jogo: Jogo, item: Item) => prepararConsulta(jogo, item))
    ipcMain.handle(Canal.BuscarPrecos, (_, pedido: PedidoBusca) => buscarPrecos(pedido))
    ipcMain.on(Canal.AbrirNoSite, (_, endereco: string) => {
        if (endereco.startsWith(ORIGEM_PERMITIDA)) shell.openExternal(endereco)
    })

    ipcMain.handle(Canal.ObterConfiguracoes, () => obterConfiguracoes())
    ipcMain.handle(Canal.SalvarConfiguracoes, (_, novas: Configuracoes) => salvarConfiguracoes(validar(novas)))
    ipcMain.handle(Canal.ListarLigas, (_, jogo: Jogo) => listarLigasDoJogo(jogo))
    ipcMain.on(Canal.FecharConfiguracoes, () => fecharConfiguracoes())

    // Só em desenvolvimento, abre um item de exemplo (ou a tela de configurações) na subida para testar sem jogo.
    const pedido = process.env['EXEMPLO_AO_ABRIR']
    const exemplo = ITENS_EXEMPLO.find((candidato) => candidato.chave === pedido)
    if (!app.isPackaged && exemplo) exibirItem(exemplo.jogo, exemplo.texto)
    if (!app.isPackaged && pedido === 'configuracoes') abrirConfiguracoes()
}

// A tela já limita os campos, mas o arquivo salvo é lido pelo hook de teclado e não pode sair quebrado.
function validar(novas: Configuracoes): Configuracoes {
    const porcentagem = Math.round(novas.porcentagemMinimo) || CONFIGURACOES_PADRAO.porcentagemMinimo
    return {
        ligas: novas.ligas,
        atalho: novas.atalho.tecla in UiohookKey ? novas.atalho : CONFIGURACOES_PADRAO.atalho,
        porcentagemMinimo: Math.min(100, Math.max(50, porcentagem)),
        iniciarComWindows: Boolean(novas.iniciarComWindows)
    }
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
