import { app } from 'electron'
import type { Item } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import { cotar, montarTabela, type CotacaoNinja, type RespostaNinja, type TabelaNinja } from '@compartilhado/ninja'

const ENDERECO: Record<Jogo, string> = {
    poe1: 'https://poe.ninja/poe1/api/economy/exchange/current/overview',
    poe2: 'https://poe.ninja/poe2/api/economy/exchange/current/overview'
}

// Categorias com preço por nome em dezembro de 2026. Categoria que some do poe.ninja só volta vazia.
const CATEGORIAS: Record<Jogo, string[]> = {
    poe1: ['Currency', 'Fragment', 'DivinationCard', 'Essence', 'Fossil', 'Resonator', 'Oil', 'DeliriumOrb', 'Omen', 'Tattoo', 'Artifact', 'AllflameEmber', 'Runegraft'],
    poe2: ['Currency', 'Fragments', 'Runes', 'Essences', 'Ritual', 'Expedition', 'Delirium', 'Breach', 'Abyss', 'UncutGems', 'LineageSupportGems']
}

// O jogador pensa em div e na moeda de troca do dia a dia, chaos no PoE 1 e exalted no PoE 2.
const MOEDA_SECUNDARIA: Record<Jogo, string> = { poe1: 'divine', poe2: 'exalted' }

// O poe.ninja recalcula os preços a cada poucos minutos. Quinze minutos de cache não perdem nada.
const VALIDADE_MS = 15 * 60 * 1000

// Poucas de cada vez para não despejar doze requisições juntas num serviço gratuito.
const REQUISICOES_SIMULTANEAS = 3

interface TabelaEmCache {
    tabela: TabelaNinja
    carregadaEm: number
}

const cache = new Map<string, TabelaEmCache>()
const carregando = new Map<string, Promise<TabelaNinja | null>>()

// Nulo quando o item não tem preço por nome ou o poe.ninja não respondeu. Nos dois casos o trade assume.
export async function cotarNoNinja(jogo: Jogo, liga: string, item: Item): Promise<CotacaoNinja | null> {
    const tabela = await obterTabela(jogo, liga)
    return tabela ? cotar(tabela, item) : null
}

async function obterTabela(jogo: Jogo, liga: string): Promise<TabelaNinja | null> {
    const chave = `${jogo}|${liga}`
    const emCache = cache.get(chave)
    if (emCache && Date.now() - emCache.carregadaEm < VALIDADE_MS) return emCache.tabela

    let pendente = carregando.get(chave)
    if (!pendente) {
        pendente = carregarTabela(jogo, liga)
            // Falhou, a tabela vencida ainda serve. O preço envelhece em vez de sumir.
            .catch(() => emCache?.tabela ?? null)
            .finally(() => carregando.delete(chave))
        carregando.set(chave, pendente)
    }
    return pendente
}

async function carregarTabela(jogo: Jogo, liga: string): Promise<TabelaNinja> {
    const categorias = [...CATEGORIAS[jogo]]
    const respostas: RespostaNinja[] = []

    const trabalhar = async (): Promise<void> => {
        for (let categoria = categorias.shift(); categoria; categoria = categorias.shift()) {
            // Uma categoria fora do ar não derruba as outras, o item dela só cai no trade.
            const resposta = await buscarCategoria(jogo, liga, categoria).catch(() => null)
            if (resposta) respostas.push(resposta)
        }
    }
    await Promise.all(Array.from({ length: REQUISICOES_SIMULTANEAS }, trabalhar))
    if (respostas.length === 0) throw new Error('poe.ninja não respondeu nenhuma categoria.')

    const tabela = montarTabela(respostas, MOEDA_SECUNDARIA[jogo])
    cache.set(`${jogo}|${liga}`, { tabela, carregadaEm: Date.now() })
    return tabela
}

async function buscarCategoria(jogo: Jogo, liga: string, categoria: string): Promise<RespostaNinja> {
    const endereco = `${ENDERECO[jogo]}?league=${encodeURIComponent(liga)}&type=${categoria}`
    const resposta = await fetch(endereco, {
        headers: { 'User-Agent': `poe-price-overlay/${app.getVersion()} (+https://github.com/paiineli/poe-price-overlay)` }
    })
    if (!resposta.ok) throw new Error(`poe.ninja respondeu ${resposta.status} em ${categoria}.`)
    return (await resposta.json()) as RespostaNinja
}
