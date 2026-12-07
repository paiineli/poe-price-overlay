import type { Item } from '../item'
import type { CotacaoNinja, RespostaNinja, TabelaNinja, Valor } from './tipos'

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
        const preco = nome ? tabela.precos.get(nome) : undefined
        if (!nome || !preco) continue
        return {
            nome,
            valor: preco.valor,
            moedaPrincipal: tabela.moedaPrincipal,
            moedaSecundaria: tabela.moedaSecundaria,
            taxaSecundaria: tabela.taxaSecundaria,
            volume: preco.volume,
            quantidade: item.pilha?.atual ?? 1
        }
    }
    return null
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
