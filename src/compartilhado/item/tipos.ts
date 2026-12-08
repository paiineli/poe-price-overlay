// Raridade e influência ficam como o jogo escreve, porque é o texto que chega no Ctrl+C.
export type Raridade = 'Normal' | 'Magic' | 'Rare' | 'Unique' | 'Currency' | 'Gem' | 'Divination Card' | 'Quest'

export type Influencia = 'Shaper' | 'Elder' | 'Crusader' | 'Redeemer' | 'Hunter' | 'Warlord' | 'Searing Exarch' | 'Eater of Worlds'

export type OrigemModificador =
    | 'explicito'
    | 'implicito'
    | 'encantamento'
    | 'craftado'
    | 'fraturado'
    | 'runa'
    | 'profanado'
    | 'flagelo'

export type Afixo = 'prefixo' | 'sufixo'

export interface Modificador {
    // Linha como aparece no jogo, sem a marcação de origem.
    texto: string
    // Texto com cada número trocado por #, o formato usado para achar o stat no trade.
    modelo: string
    valores: number[]
    origem: OrigemModificador
    // Prefixo, sufixo e tier só vêm no texto avançado (Ctrl+Alt+C).
    afixo?: Afixo
    tier?: number
}

export interface Requisitos {
    nivel?: number
    forca?: number
    destreza?: number
    inteligencia?: number
}

export interface Pilha {
    atual: number
    maximo: number
}

export interface Engastes {
    quantidade: number
    // O PoE 2 não tem link, então lá o maior grupo é sempre 1.
    maiorLink: number
}

export interface Item {
    classe: string
    raridade: Raridade
    // Nome de único ou raro. Nulo quando o item só mostra a base.
    nome: string | null
    // No item mágico é a linha inteira (prefixo, base e sufixo). A base sai da lista de itens do trade na fase 3.
    base: string
    // Linhas "Chave: valor" do bloco de propriedades, sem o "(augmented)".
    propriedades: Record<string, string>
    qualidade?: number
    nivelItem?: number
    nivelGema?: number
    // Tier do mapa no PoE 1 ou da waystone no PoE 2.
    tierMapa?: number
    pilha?: Pilha
    engastes?: Engastes
    requisitos: Requisitos
    modificadores: Modificador[]
    influencias: Influencia[]
    corrompido: boolean
    naoIdentificado: boolean
    espelhado: boolean
    sintetizado: boolean
    fraturado: boolean
    nota?: string
}
