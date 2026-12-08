import koffi from 'koffi'
import type { Jogo } from '@compartilhado/jogo'

// Comparação exata de propósito, uma aba "Path of Exile wiki" no navegador não pode contar como o jogo.
const JOGO_POR_TITULO: Record<string, Jogo> = {
    'Path of Exile': 'poe1',
    'Path of Exile 2': 'poe2'
}

const user32 = koffi.load('user32.dll')
const getForegroundWindow = user32.func('void* __stdcall GetForegroundWindow()')
const getWindowTextW = user32.func('int __stdcall GetWindowTextW(void* hWnd, void* lpString, int nMaxCount)')
const setForegroundWindow = user32.func('bool __stdcall SetForegroundWindow(void* hWnd)')

// A última janela do jogo vista em foco. Com o app em foco, o atalho devolve o foco para ela antes de copiar.
let ultimoJogo: { janela: unknown; jogo: Jogo } | null = null

export function tituloJanelaAtiva(): string {
    return lerTitulo(getForegroundWindow())
}

function lerTitulo(janela: unknown): string {
    if (!janela) return ''

    const maximoCaracteres = 256
    const buffer = Buffer.alloc(maximoCaracteres * 2)
    const caracteres = getWindowTextW(janela, buffer, maximoCaracteres) as number
    return buffer.toString('utf16le', 0, caracteres * 2)
}

export function jogoEmFoco(): Jogo | null {
    const janela = getForegroundWindow()
    const jogo = JOGO_POR_TITULO[lerTitulo(janela)] ?? null
    if (jogo) ultimoJogo = { janela, jogo }
    return jogo
}

// O Windows só deixa trocar o foco quando quem pede está em primeiro plano, que é o caso com o app em foco.
// Devolve o jogo quando a janela dele ainda existe com o mesmo título.
export function focarUltimoJogo(): Jogo | null {
    if (!ultimoJogo || JOGO_POR_TITULO[lerTitulo(ultimoJogo.janela)] !== ultimoJogo.jogo) return null
    return setForegroundWindow(ultimoJogo.janela) ? ultimoJogo.jogo : null
}
