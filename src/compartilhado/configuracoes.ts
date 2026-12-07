import type { Jogo } from './jogo'

export interface Atalho {
    // Nome da tecla como o uiohook conhece: "D", "F5", "1".
    tecla: string
    ctrl: boolean
    shift: boolean
    alt: boolean
}

export interface Configuracoes {
    // Sem liga escolhida vale a de desafio atual, que o app descobre sozinho.
    ligas: Partial<Record<Jogo, string>>
    atalho: Atalho
    // Porcentagem do valor do mod usada como mínimo no filtro do trade.
    porcentagemMinimo: number
    iniciarComWindows: boolean
}

export const CONFIGURACOES_PADRAO: Configuracoes = {
    ligas: {},
    atalho: { tecla: 'D', ctrl: true, shift: false, alt: false },
    porcentagemMinimo: 90,
    iniciarComWindows: false
}

export interface LigasDoJogo {
    automatica: string
    disponiveis: string[]
}

export function descreverAtalho(atalho: Atalho): string {
    return [atalho.ctrl && 'Ctrl', atalho.shift && 'Shift', atalho.alt && 'Alt', atalho.tecla].filter(Boolean).join(' + ')
}
