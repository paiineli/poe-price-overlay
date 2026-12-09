import type { Item, Modificador, OrigemModificador } from '../item'
import type { FiltroModificador, IndiceStats, StatTrade } from './tipos'

const TIPO_STAT_POR_ORIGEM: Record<OrigemModificador, string> = {
    explicito: 'explicit',
    implicito: 'implicit',
    encantamento: 'enchant',
    craftado: 'crafted',
    fraturado: 'fractured',
    runa: 'rune',
    profanado: 'desecrated',
    flagelo: 'scourge'
}

// Implícito vem da base, que já entra na busca. Craftado o comprador refaz no bench. Os dois começam desligados.
const ORIGENS_DESLIGADAS: readonly OrigemModificador[] = ['implicito', 'encantamento', 'craftado']

// Arma e armadura têm mods locais ("(Local)" no trade). A presença dessas propriedades denuncia o tipo.
const PROPRIEDADES_DE_ITEM_LOCAL = ['Armour', 'Evasion Rating', 'Energy Shield', 'Ward', 'Physical Damage', 'Attacks per Second']

export function montarIndiceStats(grupos: { entries: { id: string; text: string; type: string; option?: unknown }[] }[]): IndiceStats {
    const indice: IndiceStats = new Map()
    for (const stat of grupos.flatMap((grupo) => grupo.entries)) {
        // Stat com lista de opções ("Allocates #") pede um id de opção que o texto do item não traz.
        if (stat.option) continue
        const chave = `${stat.type}|${stat.text}`
        if (!indice.has(chave)) indice.set(chave, { id: stat.id, texto: stat.text })
    }
    return indice
}

// O mínimo abaixo do valor (90% por padrão) acha itens parecidos sem zerar a busca por causa de um ponto.
export function sugerirFiltros(item: Item, indice: IndiceStats, fatorMinimo = 0.9): FiltroModificador[] {
    // Único é buscado pelo nome, o preço dele quase nunca depende dos números.
    if (item.raridade === 'Unique') return []

    const preferirLocal = PROPRIEDADES_DE_ITEM_LOCAL.some((propriedade) => propriedade in item.propriedades)
    const filtros: FiltroModificador[] = []

    const mods = item.modificadores
    for (let indiceMod = 0; indiceMod < mods.length; indiceMod++) {
        // Mod de duas linhas ("Grants Immunity to Bleeding..." e "...Corrupted Blood") é um stat só no trade,
        // com as linhas separadas por quebra. A dupla é tentada antes da linha sozinha.
        const dupla = juntarLinhas(mods[indiceMod], mods[indiceMod + 1])
        const encontradoDupla = dupla && encontrarStat(dupla, indice, preferirLocal)
        const mod = encontradoDupla ? dupla : mods[indiceMod]
        const encontrado = encontradoDupla || encontrarStat(mod, indice, preferirLocal)
        if (encontradoDupla) indiceMod++
        if (!encontrado) continue

        filtros.push({
            statId: encontrado.stat.id,
            texto: mod.texto,
            valor: encontrado.valor,
            minimo: calcularMinimo(encontrado.valor, fatorMinimo),
            maximo: null,
            ativo: !ORIGENS_DESLIGADAS.includes(mod.origem),
            origem: mod.origem,
            ...(mod.afixo && { afixo: mod.afixo }),
            ...(mod.tier !== undefined && { tier: mod.tier })
        })
    }
    return filtros
}

function juntarLinhas(primeiro: Modificador, segundo: Modificador | undefined): Modificador | null {
    if (!segundo || primeiro.origem !== segundo.origem) return null
    return {
        ...primeiro,
        texto: `${primeiro.texto}\n${segundo.texto}`,
        modelo: `${primeiro.modelo}\n${segundo.modelo}`,
        valores: [...primeiro.valores, ...segundo.valores]
    }
}

// Em valor pequeno a margem não chega a um ponto, e arredondar para baixo apagaria o filtro (+1 gema virava 0).
function calcularMinimo(valor: number, fatorMinimo: number): number | null {
    if (valor <= 0) return null
    return valor - valor * fatorMinimo < 1 ? valor : Math.floor(valor * fatorMinimo)
}

// O trade guarda o lado positivo do stat ("+#% to X", "#% increased X") e o valor negativo vira o lado oposto.
function variantesDoModelo(mod: Modificador): { modelo: string; valor: number }[] {
    const valor = media(mod.valores)
    const variantes = [{ modelo: mod.modelo, valor }]

    if (mod.modelo.includes('-#')) variantes.push({ modelo: mod.modelo.replace('-#', '+#'), valor })
    if (mod.modelo.includes(' reduced ')) variantes.push({ modelo: mod.modelo.replace(' reduced ', ' increased '), valor: -Math.abs(valor) })
    if (mod.modelo.includes(' less ')) variantes.push({ modelo: mod.modelo.replace(' less ', ' more '), valor: -Math.abs(valor) })

    // O trade do PoE 2 guarda parte dos stats sem o sinal ("#% to Chaos Resistance").
    for (const variante of [...variantes]) {
        if (variante.modelo.includes('+#')) variantes.push({ ...variante, modelo: variante.modelo.replace('+#', '#') })
    }
    return variantes
}

function encontrarStat(mod: Modificador, indice: IndiceStats, preferirLocal: boolean): { stat: StatTrade; valor: number } | null {
    const tipo = TIPO_STAT_POR_ORIGEM[mod.origem]
    // Runa e mod profanado podem não ter grupo próprio no trade de cada jogo, então caem no explícito.
    const tipos = tipo === 'explicit' ? [tipo] : [tipo, 'explicit']

    for (const tipoStat of tipos) {
        for (const { modelo, valor } of variantesDoModelo(mod)) {
            const local = indice.get(`${tipoStat}|${modelo} (Local)`)
            const global = indice.get(`${tipoStat}|${modelo}`)
            const stat = preferirLocal ? (local ?? global) : (global ?? local)
            if (stat) return { stat, valor }
        }
    }
    return null
}

// "Adds 10 to 20 Fire Damage" vira um filtro só, e o trade compara pela média dos dois números.
function media(valores: number[]): number {
    if (valores.length === 0) return 0
    return valores.reduce((total, valor) => total + valor, 0) / valores.length
}
