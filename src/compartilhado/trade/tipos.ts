import type { Item } from '../item'
import type { Jogo } from '../jogo'

export interface StatTrade {
    id: string
    texto: string
}

// Chave "tipo|texto", por exemplo "explicit|+# to maximum Life".
export type IndiceStats = Map<string, StatTrade>

export interface FiltroModificador {
    statId: string
    texto: string
    valor: number
    minimo: number | null
    ativo: boolean
}

export interface ConsultaPreparada {
    liga: string
    filtros: FiltroModificador[]
}

export interface PedidoBusca {
    jogo: Jogo
    liga: string
    item: Item
    filtros: FiltroModificador[]
}

export interface Anuncio {
    id: string
    valor: number | null
    moeda: string | null
    vendedor: string
    online: boolean
    indexadoEm: string
}

export interface ResultadoBusca {
    total: number
    anuncios: Anuncio[]
    enderecoSite: string
}
