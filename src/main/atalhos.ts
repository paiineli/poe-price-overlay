import { uIOhook, UiohookKey, type UiohookKeyboardEvent } from 'uiohook-napi'
import type { Jogo } from '@compartilhado/jogo'
import { obterConfiguracoes } from './configuracoes'
import { jogoEmFoco } from './janela-jogo'

export function iniciarAtalhos(aoConsultarPreco: (jogo: Jogo) => void): void {
    // O hook escuta o teclado inteiro. Sem o filtro de jogo em foco, o Ctrl+D dispararia no navegador.
    uIOhook.on('keydown', (evento) => {
        if (!correspondeAoAtalho(evento)) return
        const jogo = jogoEmFoco()
        if (jogo) aoConsultarPreco(jogo)
    })

    uIOhook.start()
}

export function pararAtalhos(): void {
    uIOhook.stop()
}

// Lê a configuração a cada tecla, então trocar o atalho na tela vale na hora, sem reiniciar o hook.
function correspondeAoAtalho(evento: UiohookKeyboardEvent): boolean {
    const atalho = obterConfiguracoes().atalho
    const codigo = UiohookKey[atalho.tecla as keyof typeof UiohookKey]
    return (
        codigo !== undefined &&
        evento.keycode === codigo &&
        evento.ctrlKey === atalho.ctrl &&
        evento.shiftKey === atalho.shift &&
        evento.altKey === atalho.alt
    )
}
