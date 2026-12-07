import type { Modificador, OrigemModificador } from './tipos'

const ORIGEM_POR_MARCACAO: Record<string, OrigemModificador> = {
    implicit: 'implicito',
    enchant: 'encantamento',
    crafted: 'craftado',
    fractured: 'fraturado',
    rune: 'runa',
    desecrated: 'profanado',
    scourge: 'flagelo'
}

const MARCACAO_ORIGEM = /^(.*) \((implicit|enchant|crafted|fractured|rune|desecrated|scourge)\)$/
const NUMERO_COM_SINAL = /[+-]?\d+(?:\.\d+)?/g
const NUMERO = /\d+(?:\.\d+)?/g

export function lerModificador(linha: string): Modificador {
    const marcado = MARCACAO_ORIGEM.exec(linha)
    const texto = marcado ? marcado[1] : linha

    return {
        texto,
        // O sinal fica no modelo ("+# to maximum Life") porque os stats do trade também guardam.
        modelo: texto.replace(NUMERO, '#'),
        valores: (texto.match(NUMERO_COM_SINAL) ?? []).map(Number),
        origem: marcado ? ORIGEM_POR_MARCACAO[marcado[2]] : 'explicito'
    }
}
