import { app } from 'electron'
import electronUpdater from 'electron-updater'

// Seis horas é o suficiente para quem deixa o app aberto a semana inteira pegar a correção do dia.
const INTERVALO_VERIFICACAO_MS = 6 * 60 * 60 * 1000

// Baixa em segundo plano e instala ao fechar o app, sem interromper quem está jogando.
export function iniciarAtualizacaoAutomatica(): void {
    // A versão portátil não tem instalador para trocar, e em desenvolvimento não existe versão publicada.
    if (!app.isPackaged || process.env['PORTABLE_EXECUTABLE_DIR']) return

    const { autoUpdater } = electronUpdater
    // Falha de rede ou repositório sem release não pode virar janela de erro no meio do jogo.
    autoUpdater.on('error', () => {})

    const verificar = (): void => {
        autoUpdater.checkForUpdatesAndNotify().catch(() => {})
    }
    verificar()
    setInterval(verificar, INTERVALO_VERIFICACAO_MS)
}
