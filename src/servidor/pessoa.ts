import type { Aviso, FECHOU } from '../contratos/mensagens.ts'

export interface Tela {
  avisa(a: Aviso): void
  fecha(motivo: keyof typeof FECHOU): void
}
/** Quem está conectado à sala. */
export interface Pessoa {
  id: string
  chave: string
  apelido: string
  dono: boolean
  tela: Tela
  olhando: string | null
}
