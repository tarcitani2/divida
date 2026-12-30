import { app, ipcMain } from 'electron'
import updater from 'electron-updater'
import type { Ponte } from '../contratos/ponte.ts'

/** Atende os pedidos de atualização da tela. Falhou? Registra e o jogo segue na versão instalada. */
export function cuidaDaAtualizacao() {
  const { autoUpdater } = updater
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = false
  autoUpdater.disableWebInstaller = true
  autoUpdater.logger = console
  let adiada = false

  ipcMain.handle('procura-atualizacao', async (): ReturnType<Ponte['procuraAtualizacao']> => {
    if (adiada || !app.isPackaged) return null
    try {
      const r = await autoUpdater.checkForUpdates()
      if (!r?.isUpdateAvailable) return null
      const { version, releaseNotes } = r.updateInfo
      return { versao: version, novidades: typeof releaseNotes === 'string' ? releaseNotes : '' }
    } catch (erro) {
      console.error(`Não deu para procurar atualização: ${erro}`)
      return null
    }
  })
  ipcMain.handle('atualiza', async ({ sender }) => {
    autoUpdater.removeAllListeners('download-progress')
    autoUpdater.on('download-progress', ({ percent }) => sender.send('progresso', percent))
    await autoUpdater.downloadUpdate()
    autoUpdater.quitAndInstall(true, true)
  })
  ipcMain.on('adia-atualizacao', () => (adiada = true))
}
