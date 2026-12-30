import { contextBridge, ipcRenderer } from 'electron'
import type { Ponte, SalaAchada } from '../contratos/ponte.ts'

const ponte: Ponte = {
  procuraAtualizacao: () => ipcRenderer.invoke('procura-atualizacao'),
  atualiza(aoProgresso) {
    ipcRenderer.removeAllListeners('progresso').on('progresso', (_, porcento: number) => aoProgresso(porcento))
    return ipcRenderer.invoke('atualiza')
  },
  adiaAtualizacao: () => ipcRenderer.send('adia-atualizacao'),
  procuraSalas(aoMudar) {
    ipcRenderer.removeAllListeners('salas').on('salas', (_, salas: SalaAchada[]) => aoMudar(salas))
    ipcRenderer.send('procura-salas')
    return () => ipcRenderer.send('para-de-procurar')
  },
}
contextBridge.exposeInMainWorld('app', ponte)
