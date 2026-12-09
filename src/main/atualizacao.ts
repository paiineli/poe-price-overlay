import { app } from 'electron'
import electronUpdater from 'electron-updater'
import type { EstadoAtualizacao } from '@compartilhado/ipc'
import { fecharJanelaAtualizacao, mostrarProgressoAtualizacao } from './janela-atualizacao'

// Seis horas é o suficiente para quem deixa o app aberto a semana inteira pegar a correção do dia.
const INTERVALO_VERIFICACAO_MS = 6 * 60 * 60 * 1000
// Rede lenta na abertura não pode segurar a janelinha. Passou disso, a versão nova desce em silêncio.
const ESPERA_ABERTURA_MS = 15 * 1000

let estado: EstadoAtualizacao = 'desligada'
// Verdadeiro só na primeira verificação. Versão achada aí desce com a janelinha e reinicia o app na hora.
let naAbertura = true
let versaoNova = ''

export function estadoAtualizacao(): EstadoAtualizacao {
    return estado
}

// Na abertura avisa com a janelinha e reinicia já atualizado. Depois baixa em segundo plano e instala ao fechar.
export function iniciarAtualizacaoAutomatica(): void {
    // Em desenvolvimento não existe versão publicada para comparar.
    if (!app.isPackaged) return

    const { autoUpdater } = electronUpdater
    autoUpdater.on('checking-for-update', () => (estado = 'procurando'))
    autoUpdater.on('update-not-available', () => {
        estado = 'atualizado'
        naAbertura = false
    })
    autoUpdater.on('update-available', (info) => {
        estado = 'baixando'
        versaoNova = info.version
        if (naAbertura) mostrarProgressoAtualizacao({ etapa: 'baixando', versao: versaoNova, porcentagem: 0 })
    })
    autoUpdater.on('download-progress', (progresso) => {
        if (naAbertura) mostrarProgressoAtualizacao({ etapa: 'baixando', versao: versaoNova, porcentagem: Math.floor(progresso.percent) })
    })
    autoUpdater.on('update-downloaded', () => {
        estado = 'pronta'
        if (!naAbertura) return
        mostrarProgressoAtualizacao({ etapa: 'instalando', versao: versaoNova, porcentagem: 100 })
        // Instalador sem tela e o app abre sozinho no fim, como o Discord.
        autoUpdater.quitAndInstall(true, true)
    })
    // Falha de rede ou repositório sem release não pode virar janela de erro no meio do jogo.
    autoUpdater.on('error', () => {
        estado = 'erro'
        encerrarAbertura()
    })

    setTimeout(() => {
        if (estado === 'procurando') encerrarAbertura()
    }, ESPERA_ABERTURA_MS)
    autoUpdater.checkForUpdates().catch(() => {})
    setInterval(() => autoUpdater.checkForUpdatesAndNotify().catch(() => {}), INTERVALO_VERIFICACAO_MS)
}

function encerrarAbertura(): void {
    naAbertura = false
    fecharJanelaAtualizacao()
}

// Só a pedido do jogador, pela tela de configurações. Fecha o app e abre a versão nova.
export function instalarAtualizacao(): void {
    if (estado === 'pronta') electronUpdater.autoUpdater.quitAndInstall()
}
