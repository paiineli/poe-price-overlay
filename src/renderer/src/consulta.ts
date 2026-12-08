import type { ItemCopiadoPayload } from '@compartilhado/ipc'
import type { ConsultaPreparada, ResultadoBusca } from '@compartilhado/trade'

// Um item aberto no app. O preparo (filtros, liga e preço do poe.ninja) roda uma vez e serve consulta e bulk.
// Filtros e resultado ficam guardados aqui, então reabrir pelo histórico não gasta busca no trade.
export interface ConsultaAtual {
    numero: number
    payload: ItemCopiadoPayload
    preparando: boolean
    preparada: ConsultaPreparada | null
    resultado: ResultadoBusca | null
    erro: string
    copiadoEm: number
    // Preço resumido que aparece no histórico. Nulo enquanto ninguém buscou.
    preco: string | null
}

export const LIMITE_HISTORICO = 30
