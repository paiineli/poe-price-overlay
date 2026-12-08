import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lerItem } from '../src/compartilhado/item'
import { cotar, cotarPorNome, escolherExibicao, montarTabela, proporcao, type RespostaNinja } from '../src/compartilhado/ninja'

function itemCopiado(caminho: string) {
    return lerItem(readFileSync(join(__dirname, 'itens', caminho), 'utf8'))
}

function resposta(primary: string, rates: Record<string, number>, precos: Record<string, number>): RespostaNinja {
    const nomes = Object.keys(precos)
    return {
        core: { primary, rates },
        items: nomes.map((nome, indice) => ({ id: String(indice), name: nome })),
        lines: nomes.map((nome, indice) => ({ id: String(indice), primaryValue: precos[nome], volumePrimaryValue: 100 }))
    }
}

// Taxas de dezembro de 2026, 1 div = 208,5 c no PoE 1 e 1 div = 358,6 ex no PoE 2.
const tabelaPoe1 = montarTabela([resposta('chaos', { divine: 0.004796 }, { 'Chaos Orb': 1 }), resposta('chaos', { divine: 0.004796 }, { 'The Doctor': 1250 })], 'divine')
const tabelaPoe2 = montarTabela(
    [resposta('divine', { exalted: 358.6, chaos: 10.45 }, { 'Exalted Orb': 0.00279, 'Greater Iron Rune': 0.01, 'Fireball (Level 20)': 3 })],
    'exalted'
)

describe('cotação do poe.ninja', () => {
    it('junta as categorias numa tabela só', () => {
        expect(tabelaPoe1.precos.size).toBe(2)
        expect(tabelaPoe1).toMatchObject({ moedaPrincipal: 'chaos', moedaSecundaria: 'divine', taxaSecundaria: 0.004796 })
    })

    it('carta de divinação do PoE 1 com a pilha', () => {
        const cotacao = cotar(tabelaPoe1, itemCopiado('poe1/carta-divinacao.txt'))

        expect(cotacao).toMatchObject({ nome: 'The Doctor', valor: 1250, moedaPrincipal: 'chaos', quantidade: 2 })
    })

    it('moeda e runa do PoE 2', () => {
        expect(cotar(tabelaPoe2, itemCopiado('poe2/orbe-exaltado.txt'))).toMatchObject({ valor: 0.00279, quantidade: 1234 })
        expect(cotar(tabelaPoe2, itemCopiado('poe2/runa.txt'))).toMatchObject({ nome: 'Greater Iron Rune', quantidade: 3 })
    })

    it('raro nunca é cotado pelo nome', () => {
        expect(cotar(tabelaPoe1, itemCopiado('poe1/armadura-rara.txt'))).toBeNull()
    })

    it('item fora da tabela devolve nulo e segue para o trade', () => {
        expect(cotar(tabelaPoe1, itemCopiado('poe1/mapa.txt'))).toBeNull()
    })
})

describe('unidade de exibição', () => {
    it('PoE 1 mostra div quando passa de 1 div e chaos abaixo disso', () => {
        expect(escolherExibicao(tabelaPoe1, 1250)).toEqual([
            { quantia: 1250 * 0.004796, moeda: 'divine' },
            { quantia: 1250, moeda: 'chaos' }
        ])
        expect(escolherExibicao(tabelaPoe1, 40)[0]).toEqual({ quantia: 40, moeda: 'chaos' })
    })

    it('o próprio Divine Orb aparece em div mesmo com o arredondamento da taxa', () => {
        expect(escolherExibicao(tabelaPoe1, 208.5)[0].moeda).toBe('divine')
    })

    it('PoE 2 mostra exalted quando não chega a 1 div', () => {
        expect(escolherExibicao(tabelaPoe2, 0.05)[0]).toEqual({ quantia: 0.05 * 358.6, moeda: 'exalted' })
        expect(escolherExibicao(tabelaPoe2, 3)[0]).toEqual({ quantia: 3, moeda: 'divine' })
    })
})

describe('proporção do bulk', () => {
    it('item barato do PoE 1 vira quantos por 1 chaos', () => {
        const tabela = montarTabela([resposta('chaos', { divine: 0.004796 }, { 'Vivid Crystallised Lifeforce': 0.0568 })], 'divine')
        const razao = proporcao(cotarPorNome(tabela, 'Vivid Crystallised Lifeforce')!)

        expect(razao.moeda).toBe('chaos')
        expect(razao.pago).toBe(1)
        expect(razao.quero).toBeCloseTo(17.6, 1)
    })

    it('item caro do PoE 1 vira 1 por quantos chaos', () => {
        expect(proporcao(cotarPorNome(tabelaPoe1, 'The Doctor')!)).toEqual({ quero: 1, pago: 1250, moeda: 'chaos' })
    })

    it('no PoE 2 a conta sai em exalted, a moeda pequena', () => {
        const razao = proporcao(cotarPorNome(tabelaPoe2, 'Greater Iron Rune')!)

        expect(razao).toMatchObject({ quero: 1, moeda: 'exalted' })
        expect(razao.pago).toBeCloseTo(3.586, 3)
    })
})
