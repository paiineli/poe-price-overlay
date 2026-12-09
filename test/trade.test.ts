import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lerItem } from '../src/compartilhado/item'
import { montarConsulta, montarIndiceStats, resolverBase, sugerirFiltros, sugerirFiltrosItem } from '../src/compartilhado/trade'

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

    it('texto avançado acha os stats sem a faixa do tier', () => {
        const filtros = sugerirFiltros(itemCopiado('poe1/aljava-avancada.txt'), indice)

        expect(filtros.map((filtro) => filtro.statId)).toEqual(['explicit.stat_3299347043', 'explicit.stat_3372524247'])
        expect(filtros[0]).toMatchObject({ valor: 128, minimo: 115 })
    })

    it('valor pequeno mantém o próprio valor como mínimo', () => {
        const indiceGemas = montarIndiceStats([{ entries: [{ id: 'explicit.gemas', text: '+# to Level of Socketed Gems', type: 'explicit' }] }])
        const texto = ['Item Class: Bows', 'Rarity: Rare', 'Glyph Siege', 'Thicket Bow', '--------', 'Item Level: 85', '--------', '+1 to Level of Socketed Gems']
        const item = lerItem(texto.join('\n'))

        expect(sugerirFiltros(item, indiceGemas)[0]).toMatchObject({ valor: 1, minimo: 1 })
    })

    it('acha o stat do PoE 2 guardado sem o sinal', () => {
        const indiceResistencias = montarIndiceStats([
            {
                entries: [
                    { id: 'implicit.stat_4220027924', text: '#% to Cold Resistance', type: 'implicit' },
                    { id: 'explicit.stat_3372524247', text: '#% to Fire Resistance', type: 'explicit' }
                ]
            }
        ])
        const filtros = sugerirFiltros(itemCopiado('poe2/anel-raro.txt'), indiceResistencias)

        expect(filtros.map((filtro) => filtro.statId)).toEqual(['implicit.stat_4220027924', 'explicit.stat_3372524247'])
        expect(filtros[1]).toMatchObject({ valor: 31, minimo: 27 })
    })

    it('mod de duas linhas vira um filtro só', () => {
        const imunidade = 'Grants Immunity to Bleeding for # seconds if used while Bleeding\nGrants Immunity to Corrupted Blood for # seconds if used while affected by Corrupted Blood'
        const indiceFrasco = montarIndiceStats([
            {
                entries: [
                    { id: 'explicit.stat_700317374', text: '#% increased Amount Recovered', type: 'explicit' },
                    { id: 'explicit.stat_182714578', text: imunidade, type: 'explicit' }
                ]
            }
        ])
        const texto = [
            'Item Class: Life Flasks',
            'Rarity: Magic',
            'Concentrated Divine Life Flask of Sealing',
            '--------',
            'Item Level: 83',
            '--------',
            '{ Prefix Modifier "Concentrated" (Tier: 1) }',
            '61(60-65)% increased Amount Recovered',
            '33% reduced Recovery rate',
            '{ Suffix Modifier "of Sealing" (Tier: 1) }',
            'Grants Immunity to Bleeding for 7(6-8) seconds if used while Bleeding',
            'Grants Immunity to Corrupted Blood for 7(6-8) seconds if used while affected by Corrupted Blood'
        ]

        const filtros = sugerirFiltros(lerItem(texto.join('\n')), indiceFrasco)

        expect(filtros.map((filtro) => filtro.statId)).toEqual(['explicit.stat_700317374', 'explicit.stat_182714578'])
        expect(filtros[1]).toMatchObject({ valor: 7, minimo: 7 })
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
        const consulta = montarConsulta('poe1', item, item.base, sugerirFiltros(item, indice), sugerirFiltrosItem('poe1', item))

        expect(consulta.query.status).toEqual({ option: 'available' })
        expect(consulta.query.type).toBe('Astral Plate')
        expect(consulta.query.name).toBeUndefined()
        expect(consulta.query.filters['type_filters'].filters['rarity']).toEqual({ option: 'nonunique' })
        expect(consulta.query.filters['socket_filters'].filters['links']).toEqual({ min: 5, max: 5 })
        expect(consulta.query.filters['misc_filters'].filters).toEqual({ shaper_item: { option: 'true' }, elder_item: { option: 'true' } })
        expect(consulta.query.stats[0].filters[0]).toEqual({ id: 'implicit.stat_2901986750', value: { min: 9 }, disabled: true })
    })

    it('máximo preenchido vai junto com o mínimo', () => {
        const item = itemCopiado('poe1/armadura-rara.txt')
        const filtros = sugerirFiltros(item, indice)
        filtros[1].maximo = 130
        const consulta = montarConsulta('poe1', item, item.base, filtros, [])

        expect(consulta.query.stats[0].filters[1]).toEqual({ id: 'explicit.stat_3299347043', value: { min: 100, max: 130 }, disabled: false })
    })

    it('único busca por nome e base, respeitando corrompido', () => {
        const item = itemCopiado('poe1/unico-corrompido.txt')
        const consulta = montarConsulta('poe1', item, item.base, [], sugerirFiltrosItem('poe1', item))

        expect(consulta.query).toMatchObject({ name: 'Headhunter', type: 'Leather Belt' })
        expect(consulta.query.filters['misc_filters'].filters['corrupted']).toEqual({ option: 'true' })
    })

    it('mapa fixa o tier', () => {
        const item = itemCopiado('poe1/mapa.txt')
        const consulta = montarConsulta('poe1', item, item.base, [], sugerirFiltrosItem('poe1', item))

        expect(consulta.query.filters['map_filters'].filters['map_tier']).toEqual({ min: 16, max: 16 })
    })

    it('grupo de filtro vai ligado, senão o site abre a busca sem ele', () => {
        const item = itemCopiado('poe2/gema.txt')
        const consulta = montarConsulta('poe2', item, item.base, [], sugerirFiltrosItem('poe2', item))

        expect(consulta.query.filters['misc_filters']).toEqual({ disabled: false, filters: { gem_level: { min: 20, max: 20 }, corrupted: { option: 'false' } } })
    })

    it('link não entra no PoE 2', () => {
        const item = itemCopiado('poe2/armadura-rara.txt')
        const consulta = montarConsulta('poe2', item, item.base, [], sugerirFiltrosItem('poe2', item))

        expect(consulta.query.filters['socket_filters']).toBeUndefined()
    })
})

describe('base do item mágico', () => {
    it('acha a maior base dentro da linha do nome', () => {
        const item = itemCopiado('poe1/frasco-magico.txt')

        expect(resolverBase(item, ['Flask', 'Quicksilver Flask', 'Granite Flask'])).toBe('Quicksilver Flask')
    })
})
