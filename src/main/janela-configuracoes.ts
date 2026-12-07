import { join } from 'node:path'
import { BrowserWindow } from 'electron'

let janela: BrowserWindow | null = null

// Uma janela só. Pedir de novo traz a que já está aberta para frente.
export function abrirConfiguracoes(): void {
    if (janela) {
        janela.show()
        janela.focus()
        return
    }

    janela = new BrowserWindow({
        width: 460,
        height: 640,
        frame: false,
        transparent: true,
        resizable: false,
        backgroundColor: '#00000000',
        title: 'Configurações',
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })
    janela.on('closed', () => (janela = null))

    // A mesma tela do overlay, o hash diz ao renderer qual componente montar.
    if (process.env['ELECTRON_RENDERER_URL']) {
        janela.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#configuracoes`)
    } else {
        janela.loadFile(join(__dirname, '../renderer/index.html'), { hash: 'configuracoes' })
    }
}

export function fecharConfiguracoes(): void {
    janela?.close()
}
