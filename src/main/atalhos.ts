import { uIOhook, UiohookKey, type UiohookKeyboardEvent } from 'uiohook-napi'
import type { Jogo } from '@compartilhado/jogo'
import { jogoEmFoco } from './janela-jogo'

interface Atalho {
    tecla: number
    ctrl: boolean
    shift: boolean
    alt: boolean
}

// Fixo até a tela de configuração da fase 5.
const ATALHO_CONSULTA_PRECO: Atalho = { tecla: UiohookKey.D, ctrl: true, shift: false, alt: false }

export function iniciarAtalhos(aoConsultarPreco: (jogo: Jogo) => void): void {
    // O hook escuta o teclado inteiro. Sem o filtro de jogo em foco, o Ctrl+D dispararia no navegador.
    uIOhook.on('keydown', (evento) => {
        if (!corresponde(evento, ATALHO_CONSULTA_PRECO)) return
        const jogo = jogoEmFoco()
        if (jogo) aoConsultarPreco(jogo)
    })

    uIOhook.start()
}

export function pararAtalhos(): void {
    uIOhook.stop()
}

function corresponde(evento: UiohookKeyboardEvent, atalho: Atalho): boolean {
    return (
        evento.keycode === atalho.tecla &&
        evento.ctrlKey === atalho.ctrl &&
        evento.shiftKey === atalho.shift &&
        evento.altKey === atalho.alt
    )
}
