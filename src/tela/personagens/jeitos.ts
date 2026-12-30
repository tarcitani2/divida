import { ordemDe } from './elenco.ts'
import type { NomeDaPose } from './poses/index.ts'

/** Voz genérica de cada um, de grave a aguda. Só separa um do outro: não imita ninguém. */
export const timbre = (id: string) => ((ordemDe(id) * 5) % 12) / 11

const GANHOU: NomeDaPose[] = ['comemora', 'soco', 'danca']
const PERDEU: NomeDaPose[] = ['murcho', 'desespero', 'raiva']

/** Como cada um reage. Por ordem no elenco, até a pessoa contar o jeito de verdade de cada amigo. */
export function reacao(id: string, valor: number): NomeDaPose {
  const i = ordemDe(id)
  return valor < 0 ? PERDEU[(i + Math.floor(i / 3)) % 3]! : GANHOU[i % 3]!
}
