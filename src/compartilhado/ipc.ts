import type { Item } from './item'
import type { Jogo } from './jogo'

export const Canal = {
    ItemCopiado: 'item:copiado',
    ItemFalhou: 'item:falhou',
    OcultarOverlay: 'overlay:ocultar',
    PrepararConsulta: 'trade:preparar',
    BuscarPrecos: 'trade:buscar',
    AbrirNoSite: 'trade:abrir-site',
    ObterConfiguracoes: 'configuracoes:obter',
    SalvarConfiguracoes: 'configuracoes:salvar',
    ListarLigas: 'configuracoes:ligas',
    FecharConfiguracoes: 'configuracoes:fechar'
} as const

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
