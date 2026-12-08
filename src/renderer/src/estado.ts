import { reactive } from 'vue'
import type { Jogo } from '@compartilhado/jogo'
import type { Mercado } from '@compartilhado/ninja'
import type { SituacaoLimite } from '@compartilhado/trade'

// Estado que mais de uma página lê. A janela fica viva escondida, então ele dura enquanto o app roda.
export const estado = reactive({
    mercados: {} as Partial<Record<Jogo, Mercado>>,
    errosMercado: {} as Partial<Record<Jogo, string>>,
    carregandoMercado: {} as Partial<Record<Jogo, boolean>>,
    limite: null as SituacaoLimite | null
})

export async function carregarMercado(jogo: Jogo): Promise<void> {
    if (estado.carregandoMercado[jogo]) return
    estado.carregandoMercado[jogo] = true
    const resposta = await window.overlay.obterMercado(jogo)
    estado.carregandoMercado[jogo] = false

    if (resposta.sucesso) {
        estado.mercados[jogo] = resposta.valor
        delete estado.errosMercado[jogo]
    } else {
        estado.errosMercado[jogo] = resposta.mensagem
    }
}

// O limite muda com o tempo mesmo sem busca nova, então a tela pergunta de segundo em segundo.
export function acompanharLimite(): () => void {
    const atualizar = async (): Promise<void> => {
        estado.limite = await window.overlay.obterLimiteTrade()
    }
    atualizar()
    const intervalo = setInterval(atualizar, 1000)
    return () => clearInterval(intervalo)
}
