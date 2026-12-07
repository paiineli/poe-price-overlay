import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app } from 'electron'
import type { Jogo } from '@compartilhado/jogo'
import { montarIndiceStats, type IndiceStats } from '@compartilhado/trade'
import { buscarDados } from './cliente-trade'

// Stats e bases mudam só em patch. Um dia de cache poupa 2 MB por abertura do app.
const VALIDADE_CACHE_MS = 24 * 60 * 60 * 1000

// Liga de desafio é a que não tem essas palavras. Hardcore, SSF, Ruthless e Standard ficam para a fase 5.
const LIGA_ESPECIAL = /Hardcore|\bHC\b|SSF|Ruthless|Standard/i

export interface DadosTrade {
    liga: string
    indiceStats: IndiceStats
    bases: string[]
}

interface ListaGrupos<T> {
    result: { id: string; entries: T[] }[]
}

type Liga = { id: string; realm?: string }
type EntradaItem = { type: string; name?: string }
type EntradaStat = { id: string; text: string; type: string; option?: unknown }

const carregando = new Map<Jogo, Promise<DadosTrade>>()

export function carregarDadosTrade(jogo: Jogo): Promise<DadosTrade> {
    let dados = carregando.get(jogo)
    if (!dados) {
        dados = carregar(jogo)
        // Falhou, a próxima consulta tenta de novo em vez de ficar presa no erro.
        dados.catch(() => carregando.delete(jogo))
        carregando.set(jogo, dados)
    }
    return dados
}

async function carregar(jogo: Jogo): Promise<DadosTrade> {
    const [ligas, stats, itens] = await Promise.all([
        lerComCache<{ result: Liga[] }>(jogo, 'leagues'),
        lerComCache<ListaGrupos<EntradaStat>>(jogo, 'stats'),
        lerComCache<ListaGrupos<EntradaItem>>(jogo, 'items')
    ])

    return {
        liga: escolherLiga(ligas.result),
        indiceStats: montarIndiceStats(stats.result),
        bases: [...new Set(itens.result.flatMap((grupo) => grupo.entries.map((entrada) => entrada.type)))]
    }
}

// O trade do PoE 1 mistura pc, xbox e sony. O do PoE 2 marca tudo como realm "poe2".
const REALMS_DE_PC = ['pc', 'poe2']

function escolherLiga(ligas: Liga[]): string {
    const daPlataforma = ligas.filter((liga) => !liga.realm || REALMS_DE_PC.includes(liga.realm))
    return daPlataforma.find((liga) => !LIGA_ESPECIAL.test(liga.id))?.id ?? 'Standard'
}

// Cache vencido ainda serve quando a API está fora. O app envelhece em vez de parar.
async function lerComCache<T>(jogo: Jogo, recurso: 'leagues' | 'stats' | 'items'): Promise<T> {
    const pasta = join(app.getPath('userData'), 'cache')
    const arquivo = join(pasta, `${jogo}-${recurso}.json`)

    const cache = await lerArquivo<T>(arquivo)
    if (cache && cache.idadeMs < VALIDADE_CACHE_MS) return cache.conteudo

    try {
        const conteudo = await buscarDados<T>(jogo, recurso)
        await mkdir(pasta, { recursive: true })
        await writeFile(arquivo, JSON.stringify(conteudo))
        return conteudo
    } catch (erro) {
        if (cache) return cache.conteudo
        throw erro
    }
}

async function lerArquivo<T>(arquivo: string): Promise<{ conteudo: T; idadeMs: number } | null> {
    try {
        const informacoes = await stat(arquivo)
        const conteudo = JSON.parse(await readFile(arquivo, 'utf8')) as T
        return { conteudo, idadeMs: Date.now() - informacoes.mtimeMs }
    } catch {
        // Arquivo que não existe ou veio corrompido é o mesmo que não ter cache.
        return null
    }
}
