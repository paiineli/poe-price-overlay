import { app, clipboard, ipcMain, shell } from 'electron'
import { UiohookKey } from 'uiohook-napi'
import { ENDERECO_REPOSITORIO } from '@compartilhado/app'
import { CONFIGURACOES_PADRAO, type Configuracoes } from '@compartilhado/configuracoes'
import { Canal, type ItemCopiadoPayload, type ItemFalhouPayload, type Pagina, type Sobre } from '@compartilhado/ipc'
import { ErroLeituraItem, lerItem, type Item } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import type { PedidoBusca } from '@compartilhado/trade'
import { iniciarAtalhos, pararAtalhos } from './atalhos'
import { estadoAtualizacao, iniciarAtualizacaoAutomatica, instalarAtualizacao } from './atualizacao'
import { criarBandeja } from './bandeja'
import { aplicarInicioComWindows, carregarConfiguracoes, obterConfiguracoes, salvarConfiguracoes } from './configuracoes'
import { copiarItemSobCursor } from './copiar-item'
import { ITENS_EXEMPLO } from './itens-exemplo'
import {
    criarJanelaPrincipal,
    enviarParaJanela,
    janelaEmFoco,
    minimizarJanela,
    mostrarAoLadoDoJogo,
    mostrarJanela,
    ocultarJanela
} from './janela-principal'
import { situacaoLimiteBusca } from './trade/cliente-trade'
import { buscarPrecos, listarLigasDoJogo, obterMercado, prepararConsulta } from './trade/consultar-preco'

// A tela só abre o trade oficial e o repositório do app, nunca um endereço qualquer.
const ORIGENS_PERMITIDAS = ['https://www.pathofexile.com/', ENDERECO_REPOSITORIO]

// Pelo atalho o app abre ao lado do jogo sem tirar o foco dele. Pela bandeja é uma janela comum.
type Origem = 'jogo' | 'app'

// Duas instâncias registrariam o hook de teclado duas vezes e mandariam Ctrl+C em dobro.
if (!app.requestSingleInstanceLock()) {
    app.quit()
} else {
    app.whenReady().then(iniciar)
    // Abrir o app de novo com ele já na bandeja traz a janela para frente.
    app.on('second-instance', () => mostrarJanela())
}

function iniciar(): void {
    carregarConfiguracoes()
    aplicarInicioComWindows()

    criarJanelaPrincipal()
    criarBandeja({
        abrir: () => mostrarPagina('consulta'),
        mostrarPagina,
        testarComExemplo: (exemplo) => exibirItem(exemplo.jogo, exemplo.texto, 'app')
    })
    iniciarAtalhos(consultarPreco, janelaEmFoco)
    iniciarAtualizacaoAutomatica()

    ipcMain.on(Canal.OcultarJanela, () => ocultarJanela())
    ipcMain.on(Canal.MinimizarJanela, () => minimizarJanela())
    ipcMain.handle(Canal.PrepararConsulta, (_, jogo: Jogo, item: Item) => prepararConsulta(jogo, item))
    ipcMain.handle(Canal.BuscarPrecos, (_, pedido: PedidoBusca) => buscarPrecos(pedido))
    ipcMain.handle(Canal.ObterLimiteTrade, () => situacaoLimiteBusca())
    ipcMain.handle(Canal.ObterMercado, (_, jogo: Jogo) => obterMercado(jogo))
    ipcMain.on(Canal.AbrirLink, (_, endereco: string) => {
        if (ORIGENS_PERMITIDAS.some((origem) => endereco.startsWith(origem))) shell.openExternal(endereco)
    })
    // O whisper vai para a área de transferência e o jogador cola no chat. O app nunca digita no jogo.
    ipcMain.on(Canal.CopiarTexto, (_, texto: string) => clipboard.writeText(String(texto)))
    ipcMain.handle(Canal.ObterSobre, (): Sobre => ({ versao: app.getVersion(), atualizacao: estadoAtualizacao() }))
    ipcMain.on(Canal.InstalarAtualizacao, () => instalarAtualizacao())

    ipcMain.handle(Canal.ObterConfiguracoes, () => obterConfiguracoes())
    ipcMain.handle(Canal.SalvarConfiguracoes, (_, novas: Configuracoes) => salvarConfiguracoes(validar(novas)))
    ipcMain.handle(Canal.ListarLigas, (_, jogo: Jogo) => listarLigasDoJogo(jogo))

    // Só em desenvolvimento, abre um item de exemplo ou uma página na subida para testar sem jogo.
    const pedido = process.env['EXEMPLO_AO_ABRIR']
    const exemplo = ITENS_EXEMPLO.find((candidato) => candidato.chave === pedido)
    if (!app.isPackaged && exemplo) exibirItem(exemplo.jogo, exemplo.texto, 'app')
    if (!app.isPackaged && ['bulk', 'moedas', 'historico', 'configuracoes'].includes(pedido ?? '')) mostrarPagina(pedido as Pagina)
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
            await exibirItem(jogo, texto, 'jogo')
        } else {
            const payload: ItemFalhouPayload = { motivo: 'Nenhum item sob o cursor.' }
            await enviarParaJanela(Canal.ItemFalhou, payload)
            mostrarAoLadoDoJogo()
        }
    } finally {
        consultaEmAndamento = false
    }
}

async function mostrarPagina(pagina: Pagina): Promise<void> {
    await enviarParaJanela(Canal.MostrarPagina, pagina)
    mostrarJanela()
}

async function exibirItem(jogo: Jogo, texto: string, origem: Origem): Promise<void> {
    const payload: ItemCopiadoPayload = { jogo, texto, item: null, erroLeitura: null }

    try {
        payload.item = lerItem(texto)
    } catch (erro) {
        if (!(erro instanceof ErroLeituraItem)) throw erro
        payload.erroLeitura = erro.message
    }

    await enviarParaJanela(Canal.ItemCopiado, payload)
    if (origem === 'jogo') mostrarAoLadoDoJogo()
    else mostrarJanela()
}

// App de bandeja, fechar a janela não encerra o programa.
app.on('window-all-closed', () => {})

app.on('will-quit', () => pararAtalhos())
