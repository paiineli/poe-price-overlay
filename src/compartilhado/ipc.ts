import type { Item } from './item'
import type { Jogo } from './jogo'

export const Canal = {
    ItemCopiado: 'item:copiado',
    ItemFalhou: 'item:falhou',
    MostrarPagina: 'janela:mostrar-pagina',
    OcultarJanela: 'janela:ocultar',
    MinimizarJanela: 'janela:minimizar',
    PrepararConsulta: 'trade:preparar',
    BuscarPrecos: 'trade:buscar',
    ObterLimiteTrade: 'trade:limite',
    ObterMercado: 'ninja:mercado',
    AbrirLink: 'app:abrir-link',
    CopiarTexto: 'app:copiar-texto',
    ObterSobre: 'app:sobre',
    InstalarAtualizacao: 'app:instalar-atualizacao',
    ObterConfiguracoes: 'configuracoes:obter',
    SalvarConfiguracoes: 'configuracoes:salvar',
    ListarLigas: 'configuracoes:ligas'
} as const

export type Pagina = 'consulta' | 'bulk' | 'moedas' | 'historico' | 'configuracoes'

export interface ItemCopiadoPayload {
    jogo: Jogo
    texto: string
    // Nulo quando o texto não pôde ser lido. O texto bruto continua indo, para dar para reportar o item.
    item: Item | null
    erroLeitura: string | null
}

export interface ItemFalhouPayload {
    motivo: string
}

export type EstadoAtualizacao = 'desligada' | 'procurando' | 'atualizado' | 'baixando' | 'pronta' | 'erro'

export interface Sobre {
    versao: string
    atualizacao: EstadoAtualizacao
}
