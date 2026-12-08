import { clipboard } from 'electron'
import { uIOhook, UiohookKey } from 'uiohook-napi'

const TEMPO_MAXIMO_MS = 500
const INTERVALO_LEITURA_MS = 20

// Todo item copiado começa com essa linha, é o que separa texto de item de qualquer outra coisa.
const INICIO_TEXTO_ITEM = 'Item Class:'

// Um Ctrl+Alt+C só, uma tecla e uma ação, como a GGG permite. O que estava copiado antes volta no fim.
// O Alt pede o texto avançado, que traz tier, prefixo e sufixo de cada mod.
export async function copiarItemSobCursor(): Promise<string | null> {
    const conteudoAnterior = await clipboard.readText()
    clipboard.clear()

    uIOhook.keyTap(UiohookKey.C, [UiohookKey.Ctrl, UiohookKey.Alt])

    try {
        const inicio = Date.now()
        while (Date.now() - inicio < TEMPO_MAXIMO_MS) {
            await esperar(INTERVALO_LEITURA_MS)
            const texto = await clipboard.readText()
            if (texto.startsWith(INICIO_TEXTO_ITEM)) return texto
        }
        return null
    } finally {
        await clipboard.writeText(conteudoAnterior)
    }
}

function esperar(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
}
