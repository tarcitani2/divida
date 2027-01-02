import type { Container, Texture } from 'pixi.js'
import type { Cena } from '../../contratos/conteudo.ts'
import type { Vista } from '../../contratos/minigame.ts'
import type { criaBoneco } from '../personagens/boneco.ts'
import type { PoseDoRato } from '../ratos/poses.ts'

/** Tudo se mede com 480 de altura; a largura sobra. */
export const [ALTURA_DA_CENA, CHAO] = [480, 436]

interface Pessoa {
  id: string
  boneco: ReturnType<typeof criaBoneco>
  /** é desta tela */
  minha: boolean
}
interface Kit {
  peca(id: string): Texture
  pessoas: Pessoa[]
  /** onde a cena desenha; o que tem zIndex maior fica na frente */
  raiz: Container
  largura: number
  /** `quem` dá o tom da voz */
  toca(evento: string, quem?: string): void
}
/** Um minigame na tela. Só mostra: quem decide é o servidor, dez vezes por segundo. */
export interface Jogo<V extends Vista = Vista> {
  id: V['qual']
  nome: string
  /** uma frase */
  explica: string
  /** o que está escrito no botão; dois botões quando é escolha */
  botoes: { gesto: 'aperta' | 'pagar' | 'fugir'; texto: string }[]
  cenario: Cena['cenario']
  /** o que precisa caber de lado a lado com `n` pessoas, no celular em pé */
  largura(n: number): number
  /** o rato mostra o que fazer enquanto se lê a explicação */
  demonstra(t: number): PoseDoRato
  monta(kit: Kit): {
    /** onde escrever o nome da pessoa `i`, a partir dos pés; sem isto, logo embaixo */
    nome?(i: number): number
    /** `vista` é nula durante a explicação; `fim` são os segundos desde que acabou, ou -1 */
    atualiza(vista: V | null, t: number, dt: number, fim: number): void
  }
}
