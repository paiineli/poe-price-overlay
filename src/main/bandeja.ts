import { join } from 'node:path'
import { app, Menu, nativeImage, Tray } from 'electron'
import type { Jogo } from '@compartilhado/jogo'

interface AcoesBandeja {
    testarComExemplo: (jogo: Jogo) => void
}

// Fica numa variável do módulo, senão o coletor de lixo some com o ícone da bandeja.
let bandeja: Tray | null = null

export function criarBandeja(acoes: AcoesBandeja): void {
    bandeja = new Tray(nativeImage.createFromPath(caminhoRecurso('tray.png')))
    bandeja.setToolTip('PoE Price Overlay')
    bandeja.setContextMenu(
        Menu.buildFromTemplate([
            { label: 'PoE Price Overlay', enabled: false },
            { type: 'separator' },
            { label: 'Testar com item do PoE 1', click: () => acoes.testarComExemplo('poe1') },
            { label: 'Testar com item do PoE 2', click: () => acoes.testarComExemplo('poe2') },
            { type: 'separator' },
            { label: 'Sair', click: () => app.quit() }
        ])
    )
}

function caminhoRecurso(arquivo: string): string {
    return app.isPackaged ? join(process.resourcesPath, arquivo) : join(__dirname, '../../resources', arquivo)
}
