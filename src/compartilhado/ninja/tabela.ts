import type { Item } from '../item'
import type { Cambio, CotacaoNinja, Proporcao, RespostaNinja, TabelaNinja, Valor } from './tipos'

// Raridade que tem preço por nome. Mágico, raro e único dependem dos mods e vão sempre para o trade.
const RARIDADES_SEM_COTACAO = ['Magic', 'Rare', 'Unique']

export function montarTabela(respostas: RespostaNinja[], moedaSecundaria: string): TabelaNinja {
    const core = respostas[0]?.core
    const tabela: TabelaNinja = {
        moedaPrincipal: core?.primary ?? '',
        moedaSecundaria,
        taxaSecundaria: core?.rates[moedaSecundaria] ?? 0,
        precos: new Map()
    }

    for (const resposta of respostas) {
        const nomePorId = new Map(resposta.items.map((item) => [item.id, item.name]))
        for (const linha of resposta.lines) {
            const nome = nomePorId.get(linha.id)
            if (nome) tabela.precos.set(nome, { valor: linha.primaryValue, volume: linha.volumePrimaryValue ?? null })
        }
    }
    return tabela
}

export function cotar(tabela: TabelaNinja, item: Item): CotacaoNinja | null {
    if (RARIDADES_SEM_COTACAO.includes(item.raridade)) return null

    // Gema sem lapidação do PoE 2 é guardada com o nível no nome, "Uncut Skill Gem (Level 20)".
    const nivel = item.propriedades['Level']
    const candidatos = [item.base, nivel ? `${item.base} (Level ${parseInt(nivel, 10)})` : null]

    for (const nome of candidatos) {
        const cotacao = nome ? cotarPorNome(tabela, nome, item.pilha?.atual ?? 1) : null
        if (cotacao) return cotacao
    }
    return null
}

export function cotarPorNome(tabela: TabelaNinja, nome: string, quantidade = 1): CotacaoNinja | null {
    const preco = tabela.precos.get(nome)
    if (!preco) return null
    return {
        nome,
        valor: preco.valor,
        moedaPrincipal: tabela.moedaPrincipal,
        moedaSecundaria: tabela.moedaSecundaria,
        taxaSecundaria: tabela.taxaSecundaria,
        volume: preco.volume,
        quantidade
    }
}

// A troca grande do dia, sempre na direção que dá número maior que 1: "1 divine = 209 chaos".
export function cambioDoDia(tabela: TabelaNinja): Cambio {
    const { moedaPrincipal, moedaSecundaria, taxaSecundaria } = tabela
    return taxaSecundaria < 1
        ? { de: moedaSecundaria, para: moedaPrincipal, quantia: taxaSecundaria > 0 ? 1 / taxaSecundaria : 0 }
        : { de: moedaPrincipal, para: moedaSecundaria, quantia: taxaSecundaria }
}

// A troca em pilha é contada na moeda pequena do jogo, chaos no PoE 1 e exalted no PoE 2.
// Item barato vira "17,6 : 1" (quanto vem por uma moeda), item caro vira "1 : 211".
export function proporcao(cotacao: Pick<CotacaoNinja, 'valor' | 'moedaPrincipal' | 'moedaSecundaria' | 'taxaSecundaria'>): Proporcao {
    const principalEhPequena = cotacao.taxaSecundaria < 1
    const valor = principalEhPequena ? cotacao.valor : cotacao.valor * cotacao.taxaSecundaria
    const moeda = principalEhPequena ? cotacao.moedaPrincipal : cotacao.moedaSecundaria
    if (valor <= 0) return { quero: 0, pago: 0, moeda }
    return valor < 1 ? { quero: 1 / valor, pago: 1, moeda } : { quero: 1, pago: valor, moeda }
}

// O preço do item e a taxa do dia vêm de cálculos diferentes, e o próprio Divine Orb dá 0,9999 div.
const MINIMO_UNIDADE_GRANDE = 0.99

// Mostra na unidade grande (div) quando passa de 1, senão na pequena. A outra vai do lado como conversão.
export function escolherExibicao(cotacao: Pick<CotacaoNinja, 'moedaPrincipal' | 'moedaSecundaria' | 'taxaSecundaria'>, valor: number): [Valor, Valor] {
    const principal = { quantia: valor, moeda: cotacao.moedaPrincipal }
    const secundaria = { quantia: valor * cotacao.taxaSecundaria, moeda: cotacao.moedaSecundaria }
    const [grande, pequena] = principal.quantia <= secundaria.quantia ? [principal, secundaria] : [secundaria, principal]
    return grande.quantia >= MINIMO_UNIDADE_GRANDE ? [grande, pequena] : [pequena, grande]
}
