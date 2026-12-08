import { join } from 'node:path'
import { app } from 'electron'

// Empacotado, os ícones vão para a pasta resources ao lado do .exe (extraResources do electron-builder).
export function caminhoRecurso(arquivo: string): string {
    return app.isPackaged ? join(process.resourcesPath, arquivo) : join(__dirname, '../../resources', arquivo)
}
