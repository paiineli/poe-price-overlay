import type { Afixo, Item, OrigemModificador } from '../item'
import type { Jogo } from '../jogo'
import type { CotacaoNinja } from '../ninja'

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
    maximo: number | null
    ativo: boolean
    origem: OrigemModificador
    afixo?: Afixo
    tier?: number
}

// Propriedades do item que viram filtro além dos mods. O jogador liga e desliga cada uma.
export type ChaveFiltroItem = 'nivelItem' | 'qualidade' | 'nivelGema' | 'tierMapa' | 'links' | 'corrompido' | 'influencias'

export interface FiltroItem {
    chave: ChaveFiltroItem
    rotulo: string
    ativo: boolean
}

export interface ConsultaPreparada {
    liga: string
    filtros: FiltroModificador[]
    filtrosItem: FiltroItem[]
    // Preenchida quando o item tem preço por nome no poe.ninja. Aí o trade só busca se o jogador pedir.
    cotacao: CotacaoNinja | null
}

export interface PedidoBusca {
    jogo: Jogo
    liga: string
    item: Item
    filtros: FiltroModificador[]
    filtrosItem: FiltroItem[]
}

export interface Anuncio {
    id: string
    valor: number | null
    moeda: string | null
    vendedor: string
    online: boolean
    indexadoEm: string
    // Mensagem pronta que o trade monta para colar no chat do jogo.
    whisper: string | null
    nivelItem: number | null
}

// Quanto da regra mais apertada do trade já foi usado. A tela mostra ao lado do botão de buscar.
export interface SituacaoLimite {
    usadas: number
    maximo: number
    periodoS: number
    // Momento (Date.now) em que a próxima busca passa. Nulo quando já dá para buscar.
    liberaEm: number | null
}

export interface ResultadoBusca {
    total: number
    anuncios: Anuncio[]
    enderecoSite: string
}
