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
    return `${valor.toLocaleString('pt-BR')} ${SIGLA_MOEDA[moeda] ?? moeda}`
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
