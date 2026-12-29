/** O que o app de Windows oferece à tela. No navegador comum, não existe. */
export interface Ponte {
  /** Versão nova, ou nulo se não há, se falhou ou se a pessoa já pediu "Depois". */
  procuraAtualizacao(): Promise<{ versao: string; novidades: string } | null>
  /** Baixa, instala e reabre. Só volta se der errado. */
  atualiza(aoProgresso: (porcento: number) => void): Promise<void>
  adiaAtualizacao(): void
}

declare global {
  interface Window {
    app?: Ponte
  }
}
