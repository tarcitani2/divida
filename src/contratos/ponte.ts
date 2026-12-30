import type { Anuncio } from './mensagens.ts'

export type SalaAchada = Anuncio & { endereco: string }

/** O que o app de Windows oferece à tela. No navegador comum, não existe. */
export interface Ponte {
  /** Versão nova, ou nulo se não há, se falhou ou se a pessoa já pediu "Depois". */
  procuraAtualizacao(): Promise<{ versao: string; novidades: string } | null>
  /** Baixa, instala e reabre. Rejeita se der errado. */
  atualiza(aoProgresso: (porcento: number) => void): Promise<void>
  adiaAtualizacao(): void
  /** Ouve as salas da rede. Devolve como parar. */
  procuraSalas(aoMudar: (salas: SalaAchada[]) => void): () => void
}

declare global {
  interface Window {
    app?: Ponte
  }
}
