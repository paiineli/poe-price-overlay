import type { Item } from './item'
import type { Jogo } from './jogo'

export const Canal = {
    ItemCopiado: 'item:copiado',
    ItemFalhou: 'item:falhou',
    MostrarAba: 'overlay:mostrar-aba',
    OcultarOverlay: 'overlay:ocultar',
    FixarOverlay: 'overlay:fixar',
    PrepararConsulta: 'trade:preparar',
    BuscarPrecos: 'trade:buscar',
    ObterMercado: 'ninja:mercado',
    AbrirLink: 'app:abrir-link',
    CopiarTexto: 'app:copiar-texto',
    ObterSobre: 'app:sobre',
    InstalarAtualizacao: 'app:instalar-atualizacao',
    AbrirConfiguracoes: 'configuracoes:abrir',
    ObterConfiguracoes: 'configuracoes:obter',
    SalvarConfiguracoes: 'configuracoes:salvar',
    ListarLigas: 'configuracoes:ligas',
    FecharConfiguracoes: 'configuracoes:fechar'
} as const

export type Aba = 'item' | 'moedas' | 'historico'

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
