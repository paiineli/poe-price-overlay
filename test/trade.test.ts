import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lerItem } from '../src/compartilhado/item'
import { montarConsulta, montarIndiceStats, resolverBase, sugerirFiltros } from '../src/compartilhado/trade'

// Recorte real do /api/trade/data/stats do PoE 1, só com os stats dos itens de teste.
const indice = montarIndiceStats(JSON.parse(readFileSync(join(__dirname, 'dados', 'poe1-stats.json'), 'utf8')).result)

function itemCopiado(caminho: string) {
    return lerItem(readFileSync(join(__dirname, 'itens', caminho), 'utf8'))
}

describe('filtros sugeridos', () => {
    it('armadura rara vira um filtro por mod, implícito e craftado desligados, mínimo de 90%', () => {
        const filtros = sugerirFiltros(itemCopiado('poe1/armadura-rara.txt'), indice)

        expect(filtros.map((filtro) => filtro.statId)).toEqual([
            'implicit.stat_2901986750',
            'explicit.stat_3299347043',
            'explicit.stat_4220027924',
            'explicit.stat_1671376347',
            'crafted.stat_3372524247'
        ])
        expect(filtros.map((filtro) => filtro.ativo)).toEqual([false, true, true, true, false])
        expect(filtros[1]).toMatchObject({ valor: 112, minimo: 100 })
    })

    it('mod fraturado usa o grupo fractured do trade', () => {
        const filtros = sugerirFiltros(itemCopiado('poe1/fraturado-sintetizado.txt'), indice)

        expect(filtros.map((filtro) => filtro.statId)).toContain('fractured.stat_4283407333')
    })

    it('único não sugere filtro, é buscado pelo nome', () => {
        expect(sugerirFiltros(itemCopiado('poe1/unico-corrompido.txt'), indice)).toEqual([])
    })

    it('mod que o trade não conhece fica de fora em vez de quebrar a busca', () => {
        const filtros = sugerirFiltros(itemCopiado('poe1/mapa.txt'), indice)

        expect(filtros.map((filtro) => filtro.texto)).toEqual(['Monsters have 60% increased Area of Effect'])
    })
})

describe('consulta do trade', () => {
    it('raro busca pela base, não único, com os filtros e o link', () => {
        const item = itemCopiado('poe1/armadura-rara.txt')
        const consulta = montarConsulta('poe1', item, item.base, sugerirFiltros(item, indice))

        expect(consulta.query.type).toBe('Astral Plate')
        expect(consulta.query.name).toBeUndefined()
        expect(consulta.query.filters['type_filters'].filters['rarity']).toEqual({ option: 'nonunique' })
        expect(consulta.query.filters['socket_filters'].filters['links']).toEqual({ min: 5 })
        expect(consulta.query.stats[0].filters[0]).toEqual({ id: 'implicit.stat_2901986750', value: { min: 9 }, disabled: true })
    })

    it('único busca por nome e base, respeitando corrompido', () => {
        const item = itemCopiado('poe1/unico-corrompido.txt')
        const consulta = montarConsulta('poe1', item, item.base, [])

        expect(consulta.query).toMatchObject({ name: 'Headhunter', type: 'Leather Belt' })
        expect(consulta.query.filters['misc_filters'].filters['corrupted']).toEqual({ option: 'true' })
    })

    it('mapa fixa o tier', () => {
        const item = itemCopiado('poe1/mapa.txt')
        const consulta = montarConsulta('poe1', item, item.base, [])

        expect(consulta.query.filters['map_filters'].filters['map_tier']).toEqual({ min: 16, max: 16 })
    })

    it('link não entra no PoE 2', () => {
        const item = itemCopiado('poe2/armadura-rara.txt')
        const consulta = montarConsulta('poe2', item, item.base, [])

        expect(consulta.query.filters['socket_filters']).toBeUndefined()
    })
})

describe('base do item mágico', () => {
    it('acha a maior base dentro da linha do nome', () => {
        const item = itemCopiado('poe1/frasco-magico.txt')

        expect(resolverBase(item, ['Flask', 'Quicksilver Flask', 'Granite Flask'])).toBe('Quicksilver Flask')
    })
})
