import type { Afixo, Modificador, OrigemModificador } from './tipos'

const ORIGEM_POR_MARCACAO: Record<string, OrigemModificador> = {
    implicit: 'implicito',
    enchant: 'encantamento',
    crafted: 'craftado',
    fractured: 'fraturado',
    rune: 'runa',
    desecrated: 'profanado',
    scourge: 'flagelo'
}

// No texto avançado a origem vem no cabeçalho, e a ordem importa: "Crafted" e "Fractured" ganham de "Prefix".
const ORIGEM_POR_CABECALHO: [RegExp, OrigemModificador][] = [
    [/\bCrafted\b/, 'craftado'],
    [/\bFractured\b/, 'fraturado'],
    [/\bEnchant/, 'encantamento'],
    [/\bScourge\b/, 'flagelo'],
    [/\bDesecrated\b/, 'profanado'],
    [/\bRune\b/, 'runa'],
    [/\bImplicit\b/, 'implicito']
]

const MARCACAO_ORIGEM = /^(.*) \((implicit|enchant|crafted|fractured|rune|desecrated|scourge)\)$/
const CABECALHO = /^\{ (.+) \}$/
// "+128(115-129)" traz a faixa do tier depois do valor. A faixa pode ter número negativo e decimal.
const FAIXA_DO_TIER = /\([+-]?\d+(?:\.\d+)?-[+-]?\d+(?:\.\d+)?\)/g
// Valor que não escala com qualidade ou corrupção ganha esse aviso no fim da linha.
const AVISO_NO_FIM = / — Unscalable Value$/
const NUMERO_COM_SINAL = /[+-]?\d+(?:\.\d+)?/g
const NUMERO = /\d+(?:\.\d+)?/g

export interface CabecalhoModificador {
    origem: OrigemModificador
    afixo?: Afixo
    tier?: number
}

// "{ Prefix Modifier "Athlete's" (Tier: 2) — Life }". Devolve null quando a linha não é cabeçalho.
export function lerCabecalho(linha: string): CabecalhoModificador | null {
    const encontrado = CABECALHO.exec(linha)
    if (!encontrado) return null

    // O nome do afixo fica entre aspas e pode conter palavra como "Rune", então sai antes de procurar a origem.
    const descricao = encontrado[1].split(' — ')[0].replace(/"[^"]*"/g, '')
    const cabecalho: CabecalhoModificador = {
        origem: ORIGEM_POR_CABECALHO.find(([padrao]) => padrao.test(descricao))?.[1] ?? 'explicito'
    }
    if (/\bPrefix\b/.test(descricao)) cabecalho.afixo = 'prefixo'
    if (/\bSuffix\b/.test(descricao)) cabecalho.afixo = 'sufixo'

    const tier = /\(Tier: (\d+)\)/.exec(descricao)
    if (tier) cabecalho.tier = Number(tier[1])
    return cabecalho
}

export function lerModificador(linha: string, cabecalho?: CabecalhoModificador): Modificador {
    const limpa = linha.replace(FAIXA_DO_TIER, '').replace(AVISO_NO_FIM, '')
    const marcado = MARCACAO_ORIGEM.exec(limpa)
    const texto = marcado ? marcado[1] : limpa

    const mod: Modificador = {
        texto,
        // O sinal fica no modelo ("+# to maximum Life") porque os stats do trade também guardam.
        modelo: texto.replace(NUMERO, '#'),
        valores: (texto.match(NUMERO_COM_SINAL) ?? []).map(Number),
        origem: marcado ? ORIGEM_POR_MARCACAO[marcado[2]] : (cabecalho?.origem ?? 'explicito')
    }
    if (cabecalho?.afixo) mod.afixo = cabecalho.afixo
    if (cabecalho?.tier !== undefined) mod.tier = cabecalho.tier
    return mod
}
