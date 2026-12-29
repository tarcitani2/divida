import { Console } from 'node:console'
import { createWriteStream, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { app, BrowserWindow, dialog, Menu, session, shell } from 'electron'
import { ligaServidor } from '../servidor/servidor.ts'
import { cuidaDaAtualizacao } from './atualizacao.ts'

// pasta sem acento nem parêntese; a de desenvolvimento é outra, para não mexer na partida de verdade
app.setPath('userData', join(app.getPath('appData'), app.isPackaged ? 'divida' : 'divida-dev'))
let janela: BrowserWindow | undefined

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    if (janela?.isMinimized()) janela.restore()
    janela?.focus()
  })
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(abre).catch((erro) => {
    console.error(erro)
    dialog.showErrorBox('(Dí)vida', `O jogo não conseguiu abrir.\n\n${erro}`)
    app.quit()
  })
} else app.quit()

async function abre() {
  const dados = app.getPath('userData')
  mkdirSync(dados, { recursive: true })
  if (app.isPackaged) globalThis.console = new Console(createWriteStream(join(dados, 'registro.log')))

  const jogo = await ligaServidor({ raiz: app.getAppPath(), partidas: join(dados, 'partidas'), porta: 0 })
  const casa = `http://127.0.0.1:${jogo.porta}/`
  cuidaDaAtualizacao()
  Menu.setApplicationMenu(null)
  session.defaultSession.setPermissionRequestHandler((_, __, responde) => responde(false))

  janela = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 720,
    minHeight: 480,
    backgroundColor: '#211a4d',
    webPreferences: { preload: join(import.meta.dirname, 'ponte.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  })
  // só o próprio jogo abre aqui dentro; link de fora vai para o navegador da pessoa
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })
  janela.webContents.on('will-navigate', (e) => {
    if (!e.url.startsWith(casa)) e.preventDefault()
  })
  await janela.loadURL(casa)
}
