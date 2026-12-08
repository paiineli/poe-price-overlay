import type { LigasDoJogo } from '@compartilhado/configuracoes'
import type { Item } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import type { Mercado } from '@compartilhado/ninja'
import { falha, sucesso, type Resultado } from '@compartilhado/resultado'
import {
    montarConsulta,
    resolverBase,
    sugerirFiltros,
    sugerirFiltrosItem,
    type Anuncio,
    type ConsultaPreparada,
    type PedidoBusca,
    type ResultadoBusca
} from '@compartilhado/trade'
import { obterConfiguracoes } from '../configuracoes'
import { cotarNoNinja, obterMercadoNinja } from '../ninja/cotacoes-ninja'
import { ANUNCIOS_POR_FETCH, buscarAnuncios, enderecoSite, ErroTrade, pesquisar, type RespostaFetch } from './cliente-trade'
import { carregarDadosTrade, ligaEmUso, listarLigas } from './dados-trade'
import { LimiteAtingido } from './limite-requisicoes'

const ANUNCIOS_MOSTRADOS = 20

export async function prepararConsulta(jogo: Jogo, item: Item): Promise<Resultado<ConsultaPreparada>> {
    return tratarErros(async () => {
        const dados = await carregarDadosTrade(jogo)
        const liga = ligaEmUso(jogo, dados)
        return {
            liga,
            filtros: sugerirFiltros(item, dados.indiceStats, obterConfiguracoes().porcentagemMinimo / 100),
            filtrosItem: sugerirFiltrosItem(jogo, item),
            cotacao: await cotarNoNinja(jogo, liga, item)
        }
    })
}

export async function obterMercado(jogo: Jogo): Promise<Resultado<Mercado>> {
    return tratarErros(async () => {
        const liga = ligaEmUso(jogo, await carregarDadosTrade(jogo))
        const mercado = await obterMercadoNinja(jogo, liga)
        if (!mercado) throw new ErroTrade('O poe.ninja não respondeu. Tente de novo em instantes.')
        return mercado
    })
}

export async function listarLigasDoJogo(jogo: Jogo): Promise<Resultado<LigasDoJogo>> {
    return tratarErros(() => listarLigas(jogo))
}

export async function buscarPrecos(pedido: PedidoBusca): Promise<Resultado<ResultadoBusca>> {
    return tratarErros(async () => {
        const dados = await carregarDadosTrade(pedido.jogo)
        const base = resolverBase(pedido.item, dados.bases)
        const consulta = montarConsulta(pedido.jogo, pedido.item, base, pedido.filtros, pedido.filtrosItem)

        const busca = await pesquisar(pedido.jogo, pedido.liga, consulta)
        // Dois fetches de dez enchem a tabela sem chegar perto do limite de fetch, que é bem mais largo que o de busca.
        const anuncios = []
        for (let inicio = 0; inicio < Math.min(busca.result.length, ANUNCIOS_MOSTRADOS); inicio += ANUNCIOS_POR_FETCH) {
            const ids = busca.result.slice(inicio, inicio + ANUNCIOS_POR_FETCH)
            anuncios.push(...lerAnuncios(await buscarAnuncios(pedido.jogo, ids, busca.id)))
        }

        return { total: busca.total, anuncios, enderecoSite: enderecoSite(pedido.jogo, pedido.liga, busca.id) }
    })
}

function lerAnuncios(resposta: RespostaFetch): Anuncio[] {
    return resposta.result
        .filter((anuncio) => anuncio !== null)
        .map(({ id, listing, item }) => ({
            id,
            valor: listing.price?.amount ?? null,
            moeda: listing.price?.currency ?? null,
            vendedor: listing.account.name,
            // O trade manda um objeto quando a conta está online e null quando não está.
            online: Boolean(listing.account.online),
            indexadoEm: listing.indexed,
            whisper: listing.whisper ?? null,
            nivelItem: item?.ilvl ?? null
        }))
}

// Só erro previsível vira mensagem de tela. Bug de código continua estourando.
async function tratarErros<T>(executar: () => Promise<T>): Promise<Resultado<T>> {
    try {
        return sucesso(await executar())
    } catch (erro) {
        if (erro instanceof ErroTrade || erro instanceof LimiteAtingido) return falha(erro.message)
        throw erro
    }
}
