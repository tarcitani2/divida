import type { Cara } from '../../../contratos/turma.ts'

export type Mao = 'punho' | 'aberta' | 'aponta'
type Par<T> = [esquerdo: T, direito: T]

/** Onde cada parte quer estar no segundo `t`. As molas levam o corpo até lá. Campos em docs/animacao/poses.md. */
export type Pose = (t: number) => {
  bra: Par<number>
  cot: Par<number>
  mao?: Par<Mao>
  cara?: Cara
  tomba?: number
  pulo?: number
  /** quanto o tronco se dobra para a frente */
  curva?: number
  /** os dois braços passam pela frente */
  frente?: boolean
  deitado?: boolean
  /** fase da passada, para mexer as pernas */
  passo?: number
}
