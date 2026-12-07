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

export function tituloJanelaAtiva(): string {
    const janela = getForegroundWindow()
    if (!janela) return ''

    const maximoCaracteres = 256
    const buffer = Buffer.alloc(maximoCaracteres * 2)
    const caracteres = getWindowTextW(janela, buffer, maximoCaracteres) as number
    return buffer.toString('utf16le', 0, caracteres * 2)
}

export function jogoEmFoco(): Jogo | null {
    return JOGO_POR_TITULO[tituloJanelaAtiva()] ?? null
}
