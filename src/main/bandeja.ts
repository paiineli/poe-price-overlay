import { join } from 'node:path'
import { app, Menu, nativeImage, Tray } from 'electron'
import type { Aba } from '@compartilhado/ipc'
import { ITENS_EXEMPLO, type ItemExemplo } from './itens-exemplo'

interface AcoesBandeja {
    testarComExemplo: (exemplo: ItemExemplo) => void
    abrirConfiguracoes: () => void
    mostrarAba: (aba: Aba) => void
}

// Fica numa variável do módulo, senão o coletor de lixo some com o ícone da bandeja.
let bandeja: Tray | null = null

export function criarBandeja(acoes: AcoesBandeja): void {
    bandeja = new Tray(nativeImage.createFromPath(caminhoRecurso('tray.png')))
    bandeja.setToolTip('PoE Price Overlay')
    // Clique simples no ícone é o gesto mais natural para achar as configurações.
    bandeja.on('click', acoes.abrirConfiguracoes)
    bandeja.setContextMenu(
        Menu.buildFromTemplate([
            { label: 'PoE Price Overlay', enabled: false },
            { type: 'separator' },
            { label: 'Cotação das moedas', click: () => acoes.mostrarAba('moedas') },
            { label: 'Histórico', click: () => acoes.mostrarAba('historico') },
            { label: 'Configurações', click: acoes.abrirConfiguracoes },
            {
                label: 'Testar com item de exemplo',
                submenu: ITENS_EXEMPLO.map((exemplo) => ({ label: exemplo.rotulo, click: () => acoes.testarComExemplo(exemplo) }))
            },
            { type: 'separator' },
            { label: 'Sair', click: () => app.quit() }
        ])
    )
}

function caminhoRecurso(arquivo: string): string {
    return app.isPackaged ? join(process.resourcesPath, arquivo) : join(__dirname, '../../resources', arquivo)
}
