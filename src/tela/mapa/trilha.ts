import type { Mapa, TipoCasa } from '../../contratos/conteudo.ts'
import type { Visao } from '../../contratos/partida.ts'
import { el } from '../nucleo/elementos.ts'
import { TRECHOS } from './relato.ts'

const CASAS: Record<TipoCasa, [simbolo: string, nome: string]> = {
  sorte: ['?', 'Sorte'],
  aposta: ['$', 'Aposta'],
  mista: ['?!', 'Mista'],
  reviravolta: ['↻', 'Reviravolta'],
  pagamento: ['Pag.', 'Dia de Pagamento'],
  profissao: ['Prof.', 'Profissão'],
}

/** A trilha em texto: uma lista por trecho. A ilha desenhada entra na Fase 3. */
export function criaTrilha(mapa: Mapa, nome: (id: string) => string) {
  const lugares = new Map<string, HTMLElement>()
  const vaga = (chave: string) => {
    const e = el('span', { className: 'peoes' })
    lugares.set(chave, e)
    return e
  }
  const raiz = el(
    'section',
    { className: 'trilha', ariaLabel: 'Trilha' },
    el('p', {}, 'Largada ', vaga(`${mapa.largada}:-1`)),
    ...mapa.trechos.flatMap((t) => [
      el('h2', { textContent: TRECHOS[t.id] ?? t.id }),
      el(
        'ol',
        {},
        ...t.casas.map((tipo, i) => {
          const [simbolo, titulo] = CASAS[tipo]
          return el('li', { className: `casa ${tipo}`, title: `${i + 1}. ${titulo}` }, simbolo, vaga(`${t.id}:${i}`))
        }),
      ),
    ]),
    el('p', {}, 'Chegada ', vaga('chegada')),
  )
  let vista = ''
  const atualiza = (p: Visao) => {
    for (const v of lugares.values()) v.replaceChildren()
    for (const j of p.jogadores) {
      const chave = j.chegou ? 'chegada' : `${j.posicao.trecho}:${j.posicao.casa}`
      lugares.get(chave)!.append(el('span', { className: `peao cor-${j.id}`, title: nome(j.id), textContent: nome(j.id).slice(0, 2) }))
    }
    const daVez = p.jogadores.find((j) => j.id === p.vez)!
    const chave = `${daVez.posicao.trecho}:${daVez.posicao.casa}`
    if (chave !== vista) lugares.get(chave)!.scrollIntoView({ block: 'nearest' })
    vista = chave
  }
  return { raiz, atualiza }
}
