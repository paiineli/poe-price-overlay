// Formato do /api/economy/exchange/current/overview do poe.ninja. Só os campos que o app usa.
export interface RespostaNinja {
    core: { primary: string; rates: Record<string, number> }
    items: { id: string; name: string }[]
    lines: { id: string; primaryValue: number; volumePrimaryValue?: number }[]
}

export interface TabelaNinja {
    moedaPrincipal: string
    moedaSecundaria: string
    // Quanto 1 da moeda principal vale na secundária.
    taxaSecundaria: number
    precos: Map<string, { valor: number; volume: number | null }>
}

export interface CotacaoNinja {
    nome: string
    // Preço de uma unidade na moeda principal do jogo (chaos no PoE 1, divine no PoE 2).
    valor: number
    moedaPrincipal: string
    moedaSecundaria: string
    taxaSecundaria: number
    volume: number | null
    quantidade: number
}

// "1 divine = 209 chaos".
export interface Cambio {
    de: string
    para: string
    quantia: number
}

export interface Mercado {
    liga: string
    cambio: Cambio
    moedas: CotacaoNinja[]
}

export interface Valor {
    quantia: number
    moeda: string
}
