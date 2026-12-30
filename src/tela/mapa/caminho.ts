import type { Mapa } from '../../contratos/conteudo.ts'
import type { Visao } from '../../contratos/partida.ts'

type Posicao = Visao['jogadores'][number]['posicao']

/** As casas por onde o peão passa para ir de um lugar ao outro, com a última incluída. */
export function passos(mapa: Mapa, de: Posicao, para: Posicao): Posicao[] {
  if (de.trecho === para.trecho && para.casa >= de.casa)
    return Array.from({ length: para.casa - de.casa }, (_, i) => ({ trecho: de.trecho, casa: de.casa + i + 1 }))
  const { casas, segue } = mapa.trechos.find((t) => t.id === de.trecho)!
  const ate = passos(mapa, de, { trecho: de.trecho, casa: casas.length - 1 })
  for (const trecho of segue) {
    if (trecho !== para.trecho && !alcanca(mapa, trecho, para.trecho)) continue
    return [...ate, ...passos(mapa, { trecho, casa: -1 }, para)]
  }
  return [para]
}

const alcanca = (mapa: Mapa, de: string, ate: string): boolean =>
  mapa.trechos.find((t) => t.id === de)!.segue.some((s) => s === ate || alcanca(mapa, s, ate))
