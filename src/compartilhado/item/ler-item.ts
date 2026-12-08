import { lerCabecalho, lerModificador, type CabecalhoModificador } from './modificadores'
import type { Engastes, Influencia, Item, Modificador, Raridade, Requisitos } from './tipos'

export class ErroLeituraItem extends Error {}

const SEPARADOR_SECAO = '--------'

const RARIDADES: readonly Raridade[] = ['Normal', 'Magic', 'Rare', 'Unique', 'Currency', 'Gem', 'Divination Card', 'Quest']

// O preço desses não depende de modificador, então o texto de descrição deles não é lido como mod.
const RARIDADES_SEM_MODIFICADOR: readonly Raridade[] = ['Currency', 'Gem', 'Divination Card', 'Quest']

const INFLUENCIA_POR_LINHA: Record<string, Influencia> = {
    'Shaper Item': 'Shaper',
    'Elder Item': 'Elder',
    'Crusader Item': 'Crusader',
    'Redeemer Item': 'Redeemer',
    'Hunter Item': 'Hunter',
    'Warlord Item': 'Warlord',
    'Searing Exarch Item': 'Searing Exarch',
    'Eater of Worlds Item': 'Eater of Worlds'
}

export function lerItem(textoCopiado: string): Item {
    const secoes = separarSecoes(textoCopiado)
    const cabecalho = secoes[0] ?? []

    const classe = lerComPrefixo(cabecalho, 'Item Class: ')
    const textoRaridade = lerComPrefixo(cabecalho, 'Rarity: ')
    if (!classe || !textoRaridade) throw new ErroLeituraItem('O texto copiado não é um item de Path of Exile.')
    if (!RARIDADES.includes(textoRaridade as Raridade)) throw new ErroLeituraItem(`Raridade desconhecida "${textoRaridade}".`)

    const raridade = textoRaridade as Raridade
    const linhasNome = cabecalho.filter((linha) => !linha.startsWith('Item Class: ') && !linha.startsWith('Rarity: '))

    const item: Item = {
        classe,
        raridade,
        nome: linhasNome.length >= 2 ? linhasNome[0] : null,
        base: linhasNome.length >= 2 ? linhasNome[1] : (linhasNome[0] ?? ''),
        propriedades: {},
        requisitos: {},
        modificadores: [],
        influencias: [],
        corrompido: false,
        naoIdentificado: false,
        espelhado: false,
        sintetizado: false,
        fraturado: false
    }

    // Os dois jogos imprimem propriedades e requisitos antes do "Item Level" e os modificadores depois.
    // É essa ordem que separa bloco de propriedade de bloco de modificador.
    const secoesModificador: string[][] = []

    for (const secao of secoes.slice(1)) {
        const passouNivelItem = item.nivelItem !== undefined
        const restante = secao.filter((linha) => !consumirLinhaConhecida(linha, item))
        if (restante.length === 0) continue

        if (restante[0] === 'Requirements:') {
            item.requisitos = lerRequisitosEmBloco(restante.slice(1))
        } else if (passouNivelItem) {
            secoesModificador.push(restante)
        } else {
            Object.assign(item.propriedades, lerPropriedades(restante))
        }
    }

    aplicarPropriedades(item)

    if (!RARIDADES_SEM_MODIFICADOR.includes(raridade)) {
        item.modificadores = selecionarSecoesModificador(secoesModificador, raridade).flatMap(lerSecaoModificador)
    }

    return item
}

function separarSecoes(texto: string): string[][] {
    const secoes: string[][] = [[]]
    for (const linhaBruta of texto.replace(/\r\n/g, '\n').split('\n')) {
        const linha = linhaBruta.trim()
        if (linha === SEPARADOR_SECAO) secoes.push([])
        else if (linha) secoes[secoes.length - 1].push(linha)
    }
    return secoes.filter((secao) => secao.length > 0)
}

function lerComPrefixo(linhas: string[], prefixo: string): string | null {
    const linha = linhas.find((candidata) => candidata.startsWith(prefixo))
    return linha ? linha.slice(prefixo.length).trim() : null
}

// Linhas que significam a mesma coisa em qualquer seção. Devolve true quando a linha foi usada.
function consumirLinhaConhecida(linha: string, item: Item): boolean {
    const influencia = INFLUENCIA_POR_LINHA[linha]
    if (influencia) {
        item.influencias.push(influencia)
        return true
    }

    switch (linha) {
        case 'Corrupted':
            return (item.corrompido = true)
        case 'Unidentified':
            return (item.naoIdentificado = true)
        case 'Mirrored':
            return (item.espelhado = true)
        case 'Synthesised Item':
            return (item.sintetizado = true)
        case 'Fractured Item':
            return (item.fraturado = true)
    }

    if (linha.startsWith('Item Level: ')) {
        item.nivelItem = lerNumero(linha.slice('Item Level: '.length))
        return true
    }
    if (linha.startsWith('Stack Size: ')) {
        const [atual, maximo] = linha.slice('Stack Size: '.length).split('/')
        item.pilha = { atual: lerNumero(atual), maximo: lerNumero(maximo) }
        return true
    }
    if (linha.startsWith('Sockets: ')) {
        item.engastes = lerEngastes(linha.slice('Sockets: '.length))
        return true
    }
    if (linha.startsWith('Requires: ')) {
        item.requisitos = lerRequisitosEmLinha(linha.slice('Requires: '.length))
        return true
    }
    if (linha.startsWith('Note: ')) {
        item.nota = linha.slice('Note: '.length)
        return true
    }
    return false
}

// PoE 1 "R-G-B B" (hífen liga, espaço separa grupo), PoE 2 "S S S".
function lerEngastes(texto: string): Engastes {
    const tamanhos = texto.trim().split(/\s+/).filter(Boolean).map((grupo) => grupo.split('-').length)
    return {
        quantidade: tamanhos.reduce((total, tamanho) => total + tamanho, 0),
        maiorLink: Math.max(0, ...tamanhos)
    }
}

// "Level 65, 86 (augmented) Str, 48 Int"
function lerRequisitosEmLinha(texto: string): Requisitos {
    const requisitos: Requisitos = {}
    for (const parte of removerMarcacoes(texto).split(',')) {
        const [primeiro, segundo] = parte.trim().split(/\s+/)
        if (primeiro === 'Level') requisitos.nivel = lerNumero(segundo)
        else atribuirAtributo(requisitos, segundo, lerNumero(primeiro))
    }
    return requisitos
}

// "Requirements:" seguido de linhas "Level: 65", "Str: 86".
function lerRequisitosEmBloco(linhas: string[]): Requisitos {
    const requisitos: Requisitos = {}
    for (const [chave, valor] of Object.entries(lerPropriedades(linhas))) {
        if (chave === 'Level') requisitos.nivel = lerNumero(valor)
        else atribuirAtributo(requisitos, chave, lerNumero(valor))
    }
    return requisitos
}

function atribuirAtributo(requisitos: Requisitos, atributo: string | undefined, valor: number): void {
    if (atributo === 'Str') requisitos.forca = valor
    else if (atributo === 'Dex') requisitos.destreza = valor
    else if (atributo === 'Int') requisitos.inteligencia = valor
}

// Só as linhas "Chave: valor". Texto solto, como tags de gema e descrição de moeda, fica de fora.
function lerPropriedades(linhas: string[]): Record<string, string> {
    const propriedades: Record<string, string> = {}
    for (const linha of linhas) {
        const separador = linha.indexOf(': ')
        if (separador > 0) propriedades[linha.slice(0, separador)] = removerMarcacoes(linha.slice(separador + 2))
    }
    return propriedades
}

function aplicarPropriedades(item: Item): void {
    const { propriedades } = item
    if (propriedades['Quality']) item.qualidade = lerNumero(propriedades['Quality'])

    const tier = propriedades['Map Tier'] ?? propriedades['Waystone Tier']
    if (tier) item.tierMapa = lerNumero(tier)

    if (item.raridade === 'Gem' && propriedades['Level']) item.nivelGema = lerNumero(propriedades['Level'])
}

// O único termina com texto de ambientação, que parece bloco de mod. Ele é sempre o último, então sai.
function selecionarSecoesModificador(secoes: string[][], raridade: Raridade): string[][] {
    const semAmbientacao = raridade === 'Unique' && secoes.length > 1 ? secoes.slice(0, -1) : secoes
    return semAmbientacao.filter((secao) => !ehTextoDeUso(secao))
}

// No texto avançado cada mod vem depois de um cabeçalho "{ ... }", que vale para todas as linhas dele.
// Mod híbrido tem duas linhas sob o mesmo cabeçalho.
function lerSecaoModificador(secao: string[]): Modificador[] {
    const modificadores: Modificador[] = []
    let cabecalho: CabecalhoModificador | undefined

    for (const linha of secao) {
        const lido = lerCabecalho(linha)
        if (lido) cabecalho = lido
        // Texto explicativo do jogo vem entre parênteses e não é mod.
        else if (!/^\(.*\)$/.test(linha)) modificadores.push(lerModificador(linha, cabecalho))
    }
    return modificadores
}

// Instrução de uso ("Travel to this Map...", "Right click to drink...") é frase, e mod nunca termina com ponto.
function ehTextoDeUso(secao: string[]): boolean {
    return secao.every((linha) => linha.endsWith('.'))
}

function removerMarcacoes(texto: string): string {
    return texto.replace(/\s*\((augmented|unmet|Max)\)/g, '').trim()
}

// Primeiro número do texto, ignorando sinal, porcentagem e separador de milhar.
function lerNumero(texto: string | undefined): number {
    const encontrado = /\d[\d,]*(?:\.\d+)?/.exec(texto ?? '')
    return encontrado ? Number(encontrado[0].replace(/,/g, '')) : NaN
}
