import { join } from 'node:path'
import { BrowserWindow } from 'electron'
import { Canal, type ProgressoAtualizacao } from '@compartilhado/ipc'
import { caminhoRecurso, COR_FUNDO } from './recursos'

let janela: BrowserWindow | null = null
// Progresso que chega antes da tela carregar fica guardado e vai assim que ela abrir.
let ultimoProgresso: ProgressoAtualizacao | null = null

// Janelinha no centro, igual à do Discord: logo, texto e barra. Só existe enquanto a versão nova desce.
export function mostrarProgressoAtualizacao(progresso: ProgressoAtualizacao): void {
    ultimoProgresso = progresso
    if (janela) {
        if (!janela.webContents.isLoading()) janela.webContents.send(Canal.ProgressoAtualizacao, progresso)
        return
    }

    janela = new BrowserWindow({
        width: 300,
        height: 320,
        frame: false,
        resizable: false,
        maximizable: false,
        fullscreenable: false,
        show: false,
        center: true,
        backgroundColor: COR_FUNDO,
        title: 'PoE Price Overlay',
        icon: caminhoRecurso('icon.png'),
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })

    janela.once('ready-to-show', () => janela?.show())
    janela.webContents.on('did-finish-load', () => {
        if (ultimoProgresso) janela?.webContents.send(Canal.ProgressoAtualizacao, ultimoProgresso)
    })
    janela.on('closed', () => (janela = null))

    // A mesma tela do app, o hash troca o componente raiz.
    if (process.env['ELECTRON_RENDERER_URL']) {
        janela.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#atualizacao`)
    } else {
        janela.loadFile(join(__dirname, '../renderer/index.html'), { hash: 'atualizacao' })
    }
}

export function fecharJanelaAtualizacao(): void {
    janela?.destroy()
}
