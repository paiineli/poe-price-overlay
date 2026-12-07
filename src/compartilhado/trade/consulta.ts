import type { Item } from '../item'
import type { Jogo } from '../jogo'
import type { FiltroModificador } from './tipos'

// Formato do corpo do POST /search do trade. Só os campos que o app usa.
export interface ConsultaTrade {
    query: {
        status: { option: 'online' }
        name?: string
        type?: string
        stats: { type: 'and'; filters: { id: string; value: { min?: number }; disabled: boolean }[] }[]
        filters: Record<string, { filters: Record<string, unknown> }>
    }
    sort: { price: 'asc' }
}

export function montarConsulta(jogo: Jogo, item: Item, base: string, filtros: FiltroModificador[]): ConsultaTrade {
    const consulta: ConsultaTrade = {
        query: {
            status: { option: 'online' },
            type: base,
            stats: [{ type: 'and', filters: filtros.map(filtroStat) }],
            filters: {}
        },
        sort: { price: 'asc' }
    }

    if (item.raridade === 'Unique') {
        if (item.nome) consulta.query.name = item.nome
        adicionarFiltro(consulta, 'type_filters', 'rarity', { option: 'unique' })
    } else if (['Normal', 'Magic', 'Rare'].includes(item.raridade)) {
        adicionarFiltro(consulta, 'type_filters', 'rarity', { option: 'nonunique' })
    }

    // Corrompido muda o preço de único, gema e mapa. No raro os mods já fazem esse papel.
    if (['Unique', 'Gem'].includes(item.raridade) || item.tierMapa !== undefined) {
        adicionarFiltro(consulta, 'misc_filters', 'corrupted', { option: String(item.corrompido) })
    }

    if (item.nivelGema !== undefined) adicionarFiltro(consulta, 'misc_filters', 'gem_level', { min: item.nivelGema })
    if (item.tierMapa !== undefined) adicionarFiltro(consulta, 'map_filters', 'map_tier', { min: item.tierMapa, max: item.tierMapa })

    // Só o PoE 1 tem link, e abaixo de 5L ele não pesa no preço.
    if (jogo === 'poe1' && item.engastes && item.engastes.maiorLink >= 5) {
        adicionarFiltro(consulta, 'socket_filters', 'links', { min: item.engastes.maiorLink })
    }

    return consulta
}

function filtroStat(filtro: FiltroModificador): ConsultaTrade['query']['stats'][number]['filters'][number] {
    return { id: filtro.statId, value: filtro.minimo === null ? {} : { min: filtro.minimo }, disabled: !filtro.ativo }
}

function adicionarFiltro(consulta: ConsultaTrade, grupo: string, nome: string, valor: unknown): void {
    consulta.query.filters[grupo] ??= { filters: {} }
    consulta.query.filters[grupo].filters[nome] = valor
}

// O mágico traz prefixo e sufixo grudados na base. A base é a maior que aparece dentro da linha.
export function resolverBase(item: Item, basesConhecidas: readonly string[]): string {
    if (item.raridade !== 'Magic') return item.base
    let melhor = ''
    for (const base of basesConhecidas) {
        if (base.length > melhor.length && item.base.includes(base)) melhor = base
    }
    return melhor || item.base
}
