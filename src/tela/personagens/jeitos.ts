import { elenco } from './elenco.ts'
import type { NomeDaPose } from './poses/index.ts'

const GANHOU: NomeDaPose[] = ['comemora', 'soco', 'danca']
const PERDEU: NomeDaPose[] = ['murcho', 'desespero', 'raiva']

/** Como cada um reage. Por ordem no elenco, até a pessoa contar o jeito de verdade de cada amigo. */
export function reacao(id: string, valor: number): NomeDaPose {
  const i = Math.max(0, elenco().findIndex((p) => p.id === id))
  return valor < 0 ? PERDEU[(i + Math.floor(i / 3)) % 3]! : GANHOU[i % 3]!
}
