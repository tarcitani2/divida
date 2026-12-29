import type { Vista } from '../../contratos/minigame.ts'
import { batata } from './batata.ts'
import type { Minigame } from './minigame.ts'
import { onibus } from './onibus.ts'
import { racha } from './racha.ts'

// cada jogo guarda o estado do seu jeito; quem chama só devolve o que recebeu
export const minigames: Record<Vista['qual'], Minigame<any>> = { batata, onibus, racha }

/** Em rodízio, para não repetir o de agora há pouco. Tela dividida fica sem os de escolha secreta. */
export function qualMinigame(n: number, telaDividida: boolean): Vista['qual'] {
  const lista = Object.values(minigames).filter((m) => !(telaDividida && m.segredo))
  return lista[n % lista.length]!.id
}
