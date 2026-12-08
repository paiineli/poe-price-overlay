import type { Item } from '../item'
import type { Jogo } from '../jogo'
import type { FiltroItem } from './tipos'

// O que define o preço de cada tipo de item começa ligado. O resto aparece desligado, para refinar.
export function sugerirFiltrosItem(jogo: Jogo, item: Item): FiltroItem[] {
    const filtros: FiltroItem[] = []
    const ehGema = item.raridade === 'Gem'
    const ehMapa = item.tierMapa !== undefined

    if (item.nivelGema !== undefined) filtros.push({ chave: 'nivelGema', rotulo: `nível ${item.nivelGema}`, ativo: true })
    if (item.tierMapa !== undefined) filtros.push({ chave: 'tierMapa', rotulo: `tier ${item.tierMapa}`, ativo: true })

    // Só o PoE 1 tem link, e abaixo de 5L ele não pesa no preço.
    if (jogo === 'poe1' && item.engastes && item.engastes.maiorLink >= 5) {
        filtros.push({ chave: 'links', rotulo: `${item.engastes.maiorLink}L`, ativo: true })
    }

    if (item.influencias.length > 0) filtros.push({ chave: 'influencias', rotulo: item.influencias.join(' + ').toLowerCase(), ativo: true })

    // Corrompido muda o preço de único, gema e mapa. Nos outros fica disponível, mas desligado.
    const corrompidoPesa = item.raridade === 'Unique' || ehGema || ehMapa
    if (corrompidoPesa || item.corrompido) {
        filtros.push({ chave: 'corrompido', rotulo: item.corrompido ? 'corrompido' : 'não corrompido', ativo: corrompidoPesa })
    }

    if (item.qualidade !== undefined && item.qualidade > 0) {
        filtros.push({ chave: 'qualidade', rotulo: `${item.qualidade}%+ qualidade`, ativo: ehGema })
    }
    if (item.nivelItem !== undefined && !ehGema && !ehMapa && item.raridade !== 'Unique') {
        filtros.push({ chave: 'nivelItem', rotulo: `ilvl ${item.nivelItem}+`, ativo: false })
    }
    return filtros
}
