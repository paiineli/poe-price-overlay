import { app } from 'electron'
import type { Jogo } from '@compartilhado/jogo'
import type { ConsultaTrade, SituacaoLimite } from '@compartilhado/trade'
import { LimiteRequisicoes } from './limite-requisicoes'

const ENDERECO_API: Record<Jogo, string> = {
    poe1: 'https://www.pathofexile.com/api/trade',
    poe2: 'https://www.pathofexile.com/api/trade2'
}

const ENDERECO_SITE: Record<Jogo, string> = {
    poe1: 'https://www.pathofexile.com/trade/search',
    poe2: 'https://www.pathofexile.com/trade2/search/poe2'
}

// O fetch aceita no máximo 10 ids por chamada.
export const ANUNCIOS_POR_FETCH = 10

// Regras do trade em dezembro de 2026. Valem até a primeira resposta trazer as atuais.
const limiteBusca = new LimiteRequisicoes([{ maximo: 5, periodoMs: 10_000 }, { maximo: 15, periodoMs: 60_000 }, { maximo: 30, periodoMs: 300_000 }])
const limiteFetch = new LimiteRequisicoes([{ maximo: 12, periodoMs: 4_000 }, { maximo: 16, periodoMs: 12_000 }])
const limiteDados = new LimiteRequisicoes([{ maximo: 5, periodoMs: 10_000 }])

export class ErroTrade extends Error {}

// A busca é a política que estoura primeiro, e é a que a tela mostra ao lado do botão.
export function situacaoLimiteBusca(): SituacaoLimite {
    return limiteBusca.situacao()
}

export interface RespostaBusca {
    id: string
    total: number
    result: string[]
}

export interface RespostaFetch {
    result: ({
        id: string
        listing: {
            indexed: string
            price: { amount: number; currency: string } | null
            account: { name: string; online: unknown }
            whisper?: string
        }
        item?: { ilvl?: number }
    } | null)[]
}

export function enderecoSite(jogo: Jogo, liga: string, idBusca: string): string {
    return `${ENDERECO_SITE[jogo]}/${encodeURIComponent(liga)}/${idBusca}`
}

export function buscarDados<T>(jogo: Jogo, recurso: 'leagues' | 'stats' | 'items'): Promise<T> {
    return requisitar<T>(limiteDados, `${ENDERECO_API[jogo]}/data/${recurso}`)
}

export function pesquisar(jogo: Jogo, liga: string, consulta: ConsultaTrade): Promise<RespostaBusca> {
    return requisitar<RespostaBusca>(limiteBusca, `${ENDERECO_API[jogo]}/search/${encodeURIComponent(liga)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(consulta)
    })
}

export function buscarAnuncios(jogo: Jogo, ids: string[], idBusca: string): Promise<RespostaFetch> {
    return requisitar<RespostaFetch>(limiteFetch, `${ENDERECO_API[jogo]}/fetch/${ids.join(',')}?query=${idBusca}`)
}

async function requisitar<T>(limite: LimiteRequisicoes, endereco: string, opcoes: RequestInit = {}): Promise<T> {
    await limite.aguardarVez()

    let resposta: Response
    try {
        resposta = await fetch(endereco, {
            ...opcoes,
            // A GGG pede um User-Agent que identifique a ferramenta de terceiro.
            headers: { ...opcoes.headers, 'User-Agent': `poe-price-overlay/${app.getVersion()} (+https://github.com/paiineli/poe-price-overlay)` }
        })
    } catch {
        // O fetch só lança aqui por falha de rede, resposta com erro HTTP volta normalmente.
        throw new ErroTrade('Sem conexão com o trade. Confira a internet.')
    }
    limite.registrarResposta(resposta.headers, resposta.status)

    if (resposta.status === 429) throw new ErroTrade('Limite do trade atingido, espere um pouco.')
    if (!resposta.ok) throw new ErroTrade(await mensagemDeErro(resposta))
    return (await resposta.json()) as T
}

// O trade devolve { error: { message } } em busca inválida, que é mais útil que o status sozinho.
async function mensagemDeErro(resposta: Response): Promise<string> {
    try {
        const corpo = (await resposta.json()) as { error?: { message?: string } }
        if (corpo.error?.message) return `Trade recusou a busca: ${corpo.error.message}`
    } catch {
        // Corpo que não é JSON (página do Cloudflare, por exemplo) cai na mensagem pelo status.
    }
    return `Trade respondeu ${resposta.status}.`
}
