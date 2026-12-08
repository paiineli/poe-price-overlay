import { app, Menu, nativeImage, Tray } from 'electron'
import type { Pagina } from '@compartilhado/ipc'
import { ITENS_EXEMPLO, type ItemExemplo } from './itens-exemplo'
import { caminhoRecurso } from './recursos'

interface AcoesBandeja {
    abrir: () => void
    mostrarPagina: (pagina: Pagina) => void
    testarComExemplo: (exemplo: ItemExemplo) => void
}

// Fica numa variável do módulo, senão o coletor de lixo some com o ícone da bandeja.
let bandeja: Tray | null = null

export function criarBandeja(acoes: AcoesBandeja): void {
    bandeja = new Tray(nativeImage.createFromPath(caminhoRecurso('tray.png')))
    bandeja.setToolTip('PoE Price Overlay')
    bandeja.on('click', acoes.abrir)
    bandeja.setContextMenu(
        Menu.buildFromTemplate([
            { label: 'PoE Price Overlay', enabled: false },
            { type: 'separator' },
            { label: 'Abrir', click: acoes.abrir },
            { label: 'Bulk', click: () => acoes.mostrarPagina('bulk') },
            { label: 'Moedas', click: () => acoes.mostrarPagina('moedas') },
            { label: 'Histórico', click: () => acoes.mostrarPagina('historico') },
            { label: 'Configurações', click: () => acoes.mostrarPagina('configuracoes') },
            {
                label: 'Testar com item de exemplo',
                submenu: ITENS_EXEMPLO.map((exemplo) => ({ label: exemplo.rotulo, click: () => acoes.testarComExemplo(exemplo) }))
            },
            { type: 'separator' },
            { label: 'Sair', click: () => app.quit() }
        ])
    )
}
