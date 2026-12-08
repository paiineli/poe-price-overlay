import { uIOhook, UiohookKey, type UiohookKeyboardEvent } from 'uiohook-napi'
import type { Jogo } from '@compartilhado/jogo'
import { obterConfiguracoes } from './configuracoes'
import { focarUltimoJogo, jogoEmFoco } from './janela-jogo'

// Tempo para o jogo assumir o foco antes do Ctrl+Alt+C, senão a cópia vai para o app.
const ESPERA_FOCO_MS = 80

export function iniciarAtalhos(aoConsultarPreco: (jogo: Jogo) => void, appEmFoco: () => boolean): void {
    // O hook escuta o teclado inteiro. Sem o filtro de jogo em foco, o Ctrl+D dispararia no navegador.
    uIOhook.on('keydown', (evento) => {
        if (!correspondeAoAtalho(evento)) return
        const jogo = jogoEmFoco()
        if (jogo) return aoConsultarPreco(jogo)

        // Clicou no app para mexer num filtro e voltou o mouse para outro item: o atalho vale do mesmo jeito.
        const jogoDevolvido = appEmFoco() ? focarUltimoJogo() : null
        if (jogoDevolvido) setTimeout(() => aoConsultarPreco(jogoDevolvido), ESPERA_FOCO_MS)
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
