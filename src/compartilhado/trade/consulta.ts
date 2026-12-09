import type { Influencia, Item } from '../item'
import type { Jogo } from '../jogo'
import type { FiltroItem, FiltroModificador } from './tipos'

// Formato do corpo do POST /search do trade. Só os campos que o app usa.
export interface ConsultaTrade {
    query: {
        status: { option: 'available' }
        name?: string
        type?: string
        stats: { type: 'and'; filters: { id: string; value: { min?: number; max?: number }; disabled: boolean }[] }[]
        filters: Record<string, { disabled: boolean; filters: Record<string, unknown> }>
    }
    sort: { price: 'asc' }
}

// Searing Exarch e Eater of Worlds são implícitos e já entram como mod. Só as seis clássicas têm filtro.
const FILTRO_INFLUENCIA: Partial<Record<Influencia, string>> = {
    Shaper: 'shaper_item',
    Elder: 'elder_item',
    Crusader: 'crusader_item',
    Redeemer: 'redeemer_item',
    Hunter: 'hunter_item',
    Warlord: 'warlord_item'
}

export function montarConsulta(jogo: Jogo, item: Item, base: string, filtros: FiltroModificador[], filtrosItem: FiltroItem[]): ConsultaTrade {
    const consulta: ConsultaTrade = {
        query: {
            // Compra instantânea e vendedor online juntos. Só online esconde quem vende sem estar no jogo.
            status: { option: 'available' },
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

    // No PoE 2 nível e qualidade do item moram no grupo de tipo, no PoE 1 no grupo de diversos.
    const grupoNivel = jogo === 'poe2' ? 'type_filters' : 'misc_filters'

    // Nível de gema, tier, links e qualidade vão exatos: o preço de venda vem de quem anuncia igual, não acima.
    for (const filtro of filtrosItem.filter((candidato) => candidato.ativo)) {
        switch (filtro.chave) {
            case 'nivelGema':
                adicionarFiltro(consulta, 'misc_filters', 'gem_level', { min: item.nivelGema, max: item.nivelGema })
                break
            case 'tierMapa':
                adicionarFiltro(consulta, 'map_filters', 'map_tier', { min: item.tierMapa, max: item.tierMapa })
                break
            case 'links':
                adicionarFiltro(consulta, 'socket_filters', 'links', { min: item.engastes?.maiorLink, max: item.engastes?.maiorLink })
                break
            case 'corrompido':
                adicionarFiltro(consulta, 'misc_filters', 'corrupted', { option: String(item.corrompido) })
                break
            case 'qualidade':
                adicionarFiltro(consulta, grupoNivel, 'quality', { min: item.qualidade, max: item.qualidade })
                break
            case 'nivelItem':
                adicionarFiltro(consulta, grupoNivel, 'ilvl', { min: item.nivelItem })
                break
            case 'influencias':
                for (const influencia of item.influencias) {
                    const nome = FILTRO_INFLUENCIA[influencia]
                    if (nome) adicionarFiltro(consulta, 'misc_filters', nome, { option: 'true' })
                }
                break
        }
    }

    return consulta
}

function filtroStat(filtro: FiltroModificador): ConsultaTrade['query']['stats'][number]['filters'][number] {
    const value: { min?: number; max?: number } = {}
    if (filtro.minimo !== null) value.min = filtro.minimo
    if (filtro.maximo !== null) value.max = filtro.maximo
    return { id: filtro.statId, value, disabled: !filtro.ativo }
}

function adicionarFiltro(consulta: ConsultaTrade, grupo: string, nome: string, valor: unknown): void {
    // Sem o disabled explícito o site abre o grupo desligado e traz tudo, mesmo a API tendo filtrado.
    consulta.query.filters[grupo] ??= { disabled: false, filters: {} }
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
