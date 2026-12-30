import chao0 from '../../../arte/folhas/chao-0.webp'
import chao1 from '../../../arte/folhas/chao-1.webp'
import chao2 from '../../../arte/folhas/chao-2.webp'
import chao3 from '../../../arte/folhas/chao-3.webp'
import ilha from '../../../arte/folhas/ilha.json' with { type: 'json' }
import type { Visao } from '../../contratos/partida.ts'

type Jogador = Visao['jogadores'][number]
/** Ponto do mapa; `ordem` diz quem fica na frente. */
export interface Lugar {
  x: number
  y: number
  ordem: number
}
interface Enfeite extends Lugar {
  peca: string
  variacao: number
  vento?: boolean
  mar?: boolean
  espelho?: boolean
}

export const CHAO = [chao0, chao1, chao2, chao3]
export const AREA = { x: ilha.area[0]!, y: ilha.area[1]!, w: ilha.area[2]!, h: ilha.area[3]! }
export const ENFEITES: Enfeite[] = ilha.itens
export const PONTE = ilha.ponte

const trechos: Record<string, Lugar[]> = ilha.trechos
export const lugarDa = ({ trecho, casa }: Jogador['posicao']): Lugar => (casa < 0 ? ilha.largada : trechos[trecho]![casa]!)
export const lugarDe = (j: Jogador): Lugar => (j.chegou ? ilha.chegada : lugarDa(j.posicao))
export const CHEGADA: Lugar = ilha.chegada
/** Em que zona da ilha a pessoa está. */
export const zonaDe = ({ posicao: { trecho, casa } }: Jogador) => (ilha.zonas as Record<string, string[]>)[trecho]?.[Math.max(0, casa)] ?? 'centrao'

/** Vários na mesma casa: quem está na vez na frente, os outros em fileiras atrás. */
const FILEIRAS = [[0, 6], [-22, 0], [22, 0], [-11, -13], [11, -13], [-33, -13], [33, -13], [-22, -26], [22, -26], [0, -26], [-44, -26], [44, -26]] as const
export function arruma(jogadores: Visao['jogadores'], vez: string): Map<string, Lugar> {
  const casas = new Map<string, { lugar: Lugar; quem: string[] }>()
  for (const j of jogadores) {
    const lugar = lugarDe(j)
    const chave = `${lugar.x}:${lugar.y}`
    const casa = casas.get(chave) ?? { lugar, quem: [] }
    if (j.id === vez) casa.quem.unshift(j.id)
    else casa.quem.push(j.id)
    casas.set(chave, casa)
  }
  return new Map(
    [...casas.values()].flatMap(({ lugar, quem }) =>
      quem.map((id, i): [string, Lugar] => {
        const [dx, dy] = quem.length > 1 ? FILEIRAS[i]! : [0, 0]
        return [id, { x: lugar.x + dx, y: lugar.y + dy, ordem: lugar.ordem + 0.5 + dy / 100 }]
      }),
    ),
  )
}
