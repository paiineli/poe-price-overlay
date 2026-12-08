import { join } from 'node:path'
import { BrowserWindow, screen } from 'electron'

const LARGURA = 420
const ALTURA = 680
const DISTANCIA_CURSOR = 24

let janela: BrowserWindow | null = null
// Fixado, o overlay não some ao clicar no jogo nem pula para o cursor a cada item.
let fixado = false
// Mensagem enviada antes da tela carregar se perde. Todo envio espera esta promessa.
let telaPronta: Promise<void> = Promise.resolve()

export function criarOverlay(): void {
    janela = new BrowserWindow({
        width: LARGURA,
        height: ALTURA,
        show: false,
        frame: false,
        transparent: true,
        resizable: false,
        skipTaskbar: true,
        alwaysOnTop: true,
        backgroundColor: '#00000000',
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })

    // 'screen-saver' é o nível mais alto, o único que fica acima do jogo em Windowed Fullscreen.
    janela.setAlwaysOnTop(true, 'screen-saver')

    // Clicou de volta no jogo, o overlay some.
    janela.on('blur', () => {
        if (!fixado) janela?.hide()
    })

    const webContents = janela.webContents
    telaPronta = new Promise((resolve) => webContents.once('did-finish-load', () => resolve()))

    if (process.env['ELECTRON_RENDERER_URL']) {
        janela.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
        janela.loadFile(join(__dirname, '../renderer/index.html'))
    }
}

// Abre ao lado do cursor e troca de lado quando não cabe na tela.
export function mostrarNoCursor(): void {
    if (!janela) return
    if (fixado && janela.isVisible()) {
        janela.showInactive()
        return
    }

    const cursor = screen.getCursorScreenPoint()
    const area = screen.getDisplayNearestPoint(cursor).workArea

    let x = cursor.x + DISTANCIA_CURSOR
    if (x + LARGURA > area.x + area.width) x = cursor.x - DISTANCIA_CURSOR - LARGURA

    let y = cursor.y - Math.round(ALTURA / 3)
    y = Math.max(area.y, Math.min(y, area.y + area.height - ALTURA))

    janela.setBounds({ x: Math.max(area.x, x), y, width: LARGURA, height: ALTURA })
    janela.show()
    janela.focus()
}

export function fixarOverlay(valor: boolean): void {
    fixado = valor
}

export function ocultarOverlay(): void {
    janela?.hide()
}

export async function enviarParaOverlay(canal: string, payload: unknown): Promise<void> {
    await telaPronta
    janela?.webContents.send(canal, payload)
}
