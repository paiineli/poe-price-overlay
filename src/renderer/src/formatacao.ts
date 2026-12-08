import type { Valor } from '@compartilhado/ninja'

// Sigla que o jogador usa no chat. Moeda fora da lista aparece com o id do trade mesmo.
const SIGLA_MOEDA: Record<string, string> = {
    chaos: 'c',
    divine: 'div',
    exalted: 'ex',
    alch: 'alch',
    mirror: 'mirror'
}

export function formatarPreco(valor: number | null, moeda: string | null): string {
    if (valor === null || moeda === null) return 'sem preço'
    return `${formatarQuantia(valor)} ${siglaMoeda(moeda)}`
}

export function siglaMoeda(moeda: string): string {
    return SIGLA_MOEDA[moeda] ?? moeda
}

// Nome por extenso para os lados da troca, onde a sigla sozinha fica seca.
const NOME_MOEDA: Record<string, string> = {
    chaos: 'Chaos Orb',
    divine: 'Divine Orb',
    exalted: 'Exalted Orb'
}

export function nomeMoeda(moeda: string): string {
    return NOME_MOEDA[moeda] ?? moeda
}

export function formatarValor(valor: Valor): string {
    return formatarPreco(valor.quantia, valor.moeda)
}

// Casas decimais só onde fazem diferença, 0,35 div pesa e 1.250,4 c não. Abaixo de 1 contam os dígitos que aparecem.
export function formatarQuantia(quantia: number): string {
    if (quantia > 0 && quantia < 1) return quantia.toLocaleString('pt-BR', { maximumSignificantDigits: 2 })
    const casas = quantia < 10 ? 2 : quantia < 100 ? 1 : 0
    return quantia.toLocaleString('pt-BR', { maximumFractionDigits: casas })
}

export function tempoDesde(dataIso: string): string {
    const minutos = Math.max(0, Math.round((Date.now() - new Date(dataIso).getTime()) / 60_000))
    if (minutos < 60) return `${minutos} min`
    const horas = Math.round(minutos / 60)
    if (horas < 24) return `${horas} h`
    return `${Math.round(horas / 24)} d`
}

// Objeto reativo do Vue é um Proxy, e o IPC do Electron recusa clonar Proxy.
export function paraIpc<T>(valor: T): T {
    return JSON.parse(JSON.stringify(valor)) as T
}
