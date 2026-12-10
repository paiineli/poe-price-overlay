import { join } from 'node:path'
import { app } from 'electron'

// O mesmo --fundo do tokens.css, para a janela não piscar outra cor antes da tela carregar.
export const COR_FUNDO = '#0c0d10'

// Empacotado, os ícones vão para a pasta resources ao lado do .exe (extraResources do electron-builder).
export function caminhoRecurso(arquivo: string): string {
    return app.isPackaged ? join(process.resourcesPath, arquivo) : join(__dirname, '../../resources', arquivo)
}
