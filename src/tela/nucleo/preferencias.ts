import { grava, le } from './memoria.ts'

/** Escolhas deste aparelho. O primeiro valor de cada lista é o padrão. */
const OPCOES = {
  loading: ['alternar', 'assistir', 'apertar', 'nunca'],
  letra: ['normal', 'grande', 'maior'],
  formato: ['livre', '16:9', '21:9'],
  movimento: ['do sistema', 'reduzido', 'completo'],
} as const
export type Preferencia = keyof typeof OPCOES
type Valor<P extends Preferencia> = (typeof OPCOES)[P][number]

export const opcoesDe = <P extends Preferencia>(p: P): readonly Valor<P>[] => OPCOES[p]
export function preferencia<P extends Preferencia>(p: P): Valor<P> {
  const v = le(`pref-${p}`) as Valor<P> | null
  return v && (OPCOES[p] as readonly string[]).includes(v) ? v : OPCOES[p][0]
}
export const mudaPreferencia = <P extends Preferencia>(p: P, v: Valor<P>) => grava(`pref-${p}`, v)
