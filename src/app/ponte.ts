import { contextBridge, ipcRenderer } from 'electron'
import type { Ponte } from '../contratos/ponte.ts'

const ponte: Ponte = {
  procuraAtualizacao: () => ipcRenderer.invoke('procura-atualizacao'),
  atualiza(aoProgresso) {
    ipcRenderer.removeAllListeners('progresso').on('progresso', (_, porcento: number) => aoProgresso(porcento))
    return ipcRenderer.invoke('atualiza')
  },
  adiaAtualizacao: () => ipcRenderer.send('adia-atualizacao'),
}
contextBridge.exposeInMainWorld('app', ponte)
