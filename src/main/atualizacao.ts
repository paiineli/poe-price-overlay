import { app } from 'electron'
import electronUpdater from 'electron-updater'
import type { EstadoAtualizacao } from '@compartilhado/ipc'

// Seis horas é o suficiente para quem deixa o app aberto a semana inteira pegar a correção do dia.
const INTERVALO_VERIFICACAO_MS = 6 * 60 * 60 * 1000

let estado: EstadoAtualizacao = 'desligada'

export function estadoAtualizacao(): EstadoAtualizacao {
    return estado
}

// Baixa em segundo plano e instala ao fechar o app, sem interromper quem está jogando.
export function iniciarAtualizacaoAutomatica(): void {
    // A versão portátil não tem instalador para trocar, e em desenvolvimento não existe versão publicada.
    if (!app.isPackaged || process.env['PORTABLE_EXECUTABLE_DIR']) return

    const { autoUpdater } = electronUpdater
    autoUpdater.on('checking-for-update', () => (estado = 'procurando'))
    autoUpdater.on('update-not-available', () => (estado = 'atualizado'))
    autoUpdater.on('update-available', () => (estado = 'baixando'))
    autoUpdater.on('update-downloaded', () => (estado = 'pronta'))
    // Falha de rede ou repositório sem release não pode virar janela de erro no meio do jogo.
    autoUpdater.on('error', () => (estado = 'erro'))

    const verificar = (): void => {
        autoUpdater.checkForUpdatesAndNotify().catch(() => {})
    }
    verificar()
    setInterval(verificar, INTERVALO_VERIFICACAO_MS)
}

// Só a pedido do jogador, pela tela de configurações. Fecha o app e abre a versão nova.
export function instalarAtualizacao(): void {
    if (estado === 'pronta') electronUpdater.autoUpdater.quitAndInstall()
}
