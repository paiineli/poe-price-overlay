import { join } from 'node:path'
import { app, BrowserWindow, screen } from 'electron'
import { caminhoRecurso, COR_FUNDO } from './recursos'

const LARGURA_PADRAO = 1180
const ALTURA_PADRAO = 740
const LARGURA_MINIMA = 900
const ALTURA_MINIMA = 600
const MARGEM = 16

let janela: BrowserWindow | null = null
// Mensagem enviada antes da tela carregar se perde. Todo envio espera esta promessa.
let telaPronta: Promise<void> = Promise.resolve()
// Tamanho que o jogador escolheu arrastando a borda. Vale até fechar o app.
let tamanhoEscolhido: [number, number] | null = null
let saindo = false

export function criarJanelaPrincipal(): void {
    janela = new BrowserWindow({
        width: LARGURA_PADRAO,
        height: ALTURA_PADRAO,
        minWidth: LARGURA_MINIMA,
        minHeight: ALTURA_MINIMA,
        show: false,
        frame: false,
        backgroundColor: COR_FUNDO,
        title: 'PoE Price Overlay',
        icon: caminhoRecurso('icon.png'),
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })

    // 'resized' só dispara quando o jogador solta a borda, o setBounds do próprio app não conta.
    janela.on('resized', () => {
        const [largura, altura] = janela!.getSize()
        tamanhoEscolhido = [largura, altura]
    })

    // Fechar no X esconde. O app continua na bandeja ouvindo o atalho, e só o "Sair" encerra.
    app.on('before-quit', () => (saindo = true))
    janela.on('close', (evento) => {
        if (saindo) return
        evento.preventDefault()
        janela?.hide()
    })

    const webContents = janela.webContents
    telaPronta = new Promise((resolve) => webContents.once('did-finish-load', () => resolve()))

    if (process.env['ELECTRON_RENDERER_URL']) {
        janela.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
        janela.loadFile(join(__dirname, '../renderer/index.html'))
    }
}

// Pelo atalho, com o jogo aberto. Abre na metade esquerda, longe do inventário e do baú, sem tirar o foco
// do jogo: o próximo Ctrl+D em outro item atualiza a tela direto.
export function mostrarAoLadoDoJogo(): void {
    if (!janela) return
    // 'screen-saver' é o nível mais alto, o único que fica acima do jogo em Windowed Fullscreen.
    janela.setAlwaysOnTop(true, 'screen-saver')
    if (janela.isVisible() && !janela.isMinimized()) return

    const area = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea
    const largura = tamanhoEscolhido?.[0] ?? limitar(Math.round(area.width / 2) - MARGEM * 2, LARGURA_MINIMA, LARGURA_PADRAO)
    const altura = tamanhoEscolhido?.[1] ?? Math.min(ALTURA_PADRAO, area.height - MARGEM * 2)

    janela.setBounds({ x: area.x + MARGEM, y: area.y + Math.round((area.height - altura) / 2), width: largura, height: altura })
    janela.showInactive()
}

// Pela bandeja ou abrindo o app de novo. Aí é uma janela comum, que não fica por cima de tudo.
export function mostrarJanela(): void {
    if (!janela) return
    janela.setAlwaysOnTop(false)
    if (!janela.isVisible()) janela.center()
    if (janela.isMinimized()) janela.restore()
    janela.show()
    janela.focus()
}

export function ocultarJanela(): void {
    janela?.hide()
}

export function minimizarJanela(): void {
    janela?.minimize()
}

export function janelaEmFoco(): boolean {
    return janela?.isFocused() ?? false
}

export async function enviarParaJanela(canal: string, payload: unknown): Promise<void> {
    await telaPronta
    janela?.webContents.send(canal, payload)
}

function limitar(valor: number, minimo: number, maximo: number): number {
    return Math.min(maximo, Math.max(minimo, valor))
}
