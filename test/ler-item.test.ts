import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ErroLeituraItem, lerItem } from '../src/compartilhado/item'

// Um arquivo por item copiado, para que itens reais do jogo entrem como caso novo sem mexer aqui.
function itemCopiado(caminho: string): string {
    return readFileSync(join(__dirname, 'itens', caminho), 'utf8')
}

describe('poe2', () => {
    it('anel raro', () => {
        const item = lerItem(itemCopiado('poe2/anel-raro.txt'))

        expect(item).toMatchObject({ classe: 'Rings', raridade: 'Rare', nome: 'Gale Loop', base: 'Sapphire Ring', nivelItem: 79 })
        expect(item.requisitos).toEqual({ nivel: 52 })
        expect(item.modificadores).toHaveLength(6)
        expect(item.modificadores[0]).toEqual({ texto: '+19% to Cold Resistance', modelo: '+#% to Cold Resistance', valores: [19], origem: 'implicito' })
        expect(item.modificadores[1]).toEqual({ texto: '+68 to maximum Life', modelo: '+# to maximum Life', valores: [68], origem: 'explicito' })
    })

    it('armadura rara com runa, mod profanado e corrompida', () => {
        const item = lerItem(itemCopiado('poe2/armadura-rara.txt'))

        expect(item.qualidade).toBe(20)
        expect(item.propriedades['Armour']).toBe('512')
        expect(item.requisitos).toEqual({ nivel: 65, forca: 86 })
        expect(item.engastes).toEqual({ quantidade: 2, maiorLink: 1 })
        expect(item.corrompido).toBe(true)
        expect(item.modificadores.map((mod) => mod.origem)).toEqual(['runa', 'explicito', 'explicito', 'explicito', 'profanado'])
        expect(item.modificadores[4].valores).toEqual([12.5])
    })

    it('moeda com separador de milhar e sem modificador', () => {
        const item = lerItem(itemCopiado('poe2/orbe-exaltado.txt'))

        expect(item).toMatchObject({ raridade: 'Currency', nome: null, base: 'Exalted Orb' })
        expect(item.pilha).toEqual({ atual: 1234, maximo: 5000 })
        expect(item.modificadores).toEqual([])
    })

    it('runa', () => {
        const item = lerItem(itemCopiado('poe2/runa.txt'))

        expect(item).toMatchObject({ classe: 'Socketable', raridade: 'Currency', base: 'Greater Iron Rune' })
        expect(item.pilha).toEqual({ atual: 3, maximo: 10 })
    })

    it('gema', () => {
        const item = lerItem(itemCopiado('poe2/gema.txt'))

        expect(item).toMatchObject({ raridade: 'Gem', base: 'Fireball', nivelGema: 20 })
        expect(item.modificadores).toEqual([])
    })

    it('waystone', () => {
        const item = lerItem(itemCopiado('poe2/waystone.txt'))

        expect(item).toMatchObject({ raridade: 'Rare', base: 'Waystone (Tier 15)', tierMapa: 15, nivelItem: 80, corrompido: true })
        expect(item.propriedades['Item Quantity']).toBe('+38%')
        expect(item.modificadores).toHaveLength(2)
    })

    it('único descarta o texto de ambientação', () => {
        const item = lerItem(itemCopiado('poe2/anel-unico.txt'))

        expect(item).toMatchObject({ raridade: 'Unique', nome: 'Andvarius', base: 'Gold Ring' })
        expect(item.modificadores.map((mod) => mod.texto)).toEqual([
            '6% increased Rarity of Items found',
            '92% increased Rarity of Items found',
            '-12% to all Elemental Resistances'
        ])
        expect(item.modificadores[2].valores).toEqual([-12])
    })
})

describe('poe1', () => {
    it('armadura rara com link, requisitos em bloco e influência', () => {
        const item = lerItem(itemCopiado('poe1/armadura-rara.txt'))

        expect(item).toMatchObject({ nome: 'Grim Shell', base: 'Astral Plate', nivelItem: 86, qualidade: 20 })
        expect(item.requisitos).toEqual({ nivel: 62, forca: 180 })
        expect(item.engastes).toEqual({ quantidade: 6, maiorLink: 5 })
        expect(item.influencias).toEqual(['Shaper', 'Elder'])
        expect(item.modificadores.map((mod) => mod.origem)).toEqual(['implicito', 'explicito', 'explicito', 'explicito', 'craftado'])
    })

    it('frasco mágico guarda a linha inteira como base e ignora a instrução de uso', () => {
        const item = lerItem(itemCopiado('poe1/frasco-magico.txt'))

        expect(item).toMatchObject({ raridade: 'Magic', nome: null, base: "Alchemist's Quicksilver Flask of Adrenaline" })
        expect(item.modificadores).toHaveLength(2)
    })

    it('único corrompido com ambientação em várias linhas', () => {
        const item = lerItem(itemCopiado('poe1/unico-corrompido.txt'))

        expect(item).toMatchObject({ nome: 'Headhunter', base: 'Leather Belt', corrompido: true })
        expect(item.modificadores).toHaveLength(6)
        expect(item.modificadores.at(-1)?.texto).toBe('When you Kill a Rare monster, you gain its Modifiers for 20 seconds')
    })

    it('mapa', () => {
        const item = lerItem(itemCopiado('poe1/mapa.txt'))

        expect(item).toMatchObject({ base: 'Crimson Temple Map', tierMapa: 16, qualidade: 20, nivelItem: 83 })
        expect(item.modificadores).toHaveLength(2)
    })

    it('carta de divinação', () => {
        const item = lerItem(itemCopiado('poe1/carta-divinacao.txt'))

        expect(item).toMatchObject({ raridade: 'Divination Card', base: 'The Doctor' })
        expect(item.pilha).toEqual({ atual: 2, maximo: 8 })
        expect(item.modificadores).toEqual([])
    })

    it('texto avançado tira o cabeçalho e a faixa do tier', () => {
        const item = lerItem(itemCopiado('poe1/aljava-avancada.txt'))

        expect(item).toMatchObject({ classe: 'Quivers', nome: 'Vortex Bolt', base: 'Broadhead Arrow Quiver', nivelItem: 85 })
        expect(item.modificadores).toHaveLength(7)
        expect(item.modificadores[0]).toEqual({ texto: '10% increased Attack Speed', modelo: '#% increased Attack Speed', valores: [10], origem: 'implicito' })
        expect(item.modificadores[1]).toEqual({
            texto: '+128 to maximum Life',
            modelo: '+# to maximum Life',
            valores: [128],
            origem: 'explicito',
            afixo: 'prefixo',
            tier: 2
        })
        expect(item.modificadores[2]).toMatchObject({ texto: 'Adds 12 to 20 Physical Damage to Attacks', valores: [12, 20], tier: 4 })
        expect(item.modificadores[3]).toMatchObject({ origem: 'craftado', afixo: 'prefixo' })
        expect(item.modificadores[3].tier).toBeUndefined()
        expect(item.modificadores.slice(4).map((mod) => mod.afixo)).toEqual(['sufixo', 'sufixo', 'sufixo'])
    })

    it('texto avançado com mod híbrido e valor fixo', () => {
        const item = lerItem(itemCopiado('poe1/elmo-avancado.txt'))

        expect(item.influencias).toEqual(['Elder'])
        expect(item.engastes).toEqual({ quantidade: 4, maiorLink: 4 })
        expect(item.modificadores).toHaveLength(7)
        expect(item.modificadores[0]).toMatchObject({
            texto: 'Socketed Gems are Supported by Level 20 Concentrated Effect Support',
            afixo: 'prefixo',
            tier: 1
        })
        expect(item.modificadores[1]).toMatchObject({ texto: '23% increased Area Damage', afixo: 'prefixo', tier: 1 })
    })

    it('marcações e nota', () => {
        const item = lerItem(itemCopiado('poe1/fraturado-sintetizado.txt'))

        expect(item).toMatchObject({ naoIdentificado: true, sintetizado: true, fraturado: true, nota: '~b/o 50 chaos' })
        expect(item.modificadores.map((mod) => mod.origem)).toEqual(['implicito', 'fraturado', 'explicito'])
    })
})

describe('texto inválido', () => {
    it('recusa texto que não é item', () => {
        expect(() => lerItem('hello world')).toThrow(ErroLeituraItem)
    })

    it('recusa raridade desconhecida', () => {
        expect(() => lerItem('Item Class: Rings\nRarity: Legendary\nSome Ring')).toThrow(ErroLeituraItem)
    })
})
