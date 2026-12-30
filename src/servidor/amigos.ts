import type { Conteudo, SituacaoPronta } from '../contratos/conteudo.ts'
import type { Turma } from '../contratos/turma.ts'

const ELENCO = 12

/** O que a pasta `turma/` traz, já conferido. */
export interface TurmaPronta extends Turma {
  /** piadas internas, montadas com os cenários e as peças do jogo */
  situacoes: SituacaoPronta[]
}

/** Quem está no elenco: só genéricos, até alguém fazer o código secreto da tela inicial. */
export function criaAmigos(conteudo: Conteudo, turma: TurmaPronta, liberados: boolean) {
  const genericos = conteudo.personagens
  const poe = () => {
    conteudo.personagens = [...turma.personagens, ...genericos].slice(0, ELENCO)
    conteudo.situacoes = [...conteudo.situacoes, ...turma.situacoes]
  }
  if (liberados) poe()
  return {
    elenco: () => ({ tipo: 'elenco', personagens: conteudo.personagens, genericos, turma: liberados ? { folha: turma.folha, imagem: turma.imagem } : null }) as const,
    /** Falso se eles já estavam aqui. */
    libera() {
      if (liberados) return false
      liberados = true
      poe()
      return true
    },
  }
}
