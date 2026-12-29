import type { Visao } from '../../contratos/partida.ts'
import { el } from '../nucleo/elementos.ts'
import type { Contexto } from '../nucleo/tela.ts'
import { comSinal } from '../nucleo/texto.ts'
import { OPCOES } from './relato.ts'

const legenda = (etapa: Visao['etapa'], { id, dobro, valores }: Visao['opcoes'][number]) => {
  const valor = valores.map(comSinal).join(etapa === 'mista' ? ' a ' : ' ou ')
  return [OPCOES[id] ?? id, valor, dobro ? 'vale em dobro' : ''].filter(Boolean).join(', ')
}

/** Os botões de quem está na vez. */
export function acoes(ctx: Contexto) {
  const p = ctx.sala.partida!
  if (p.etapa === 'fim') return [el('button', { textContent: 'Ver resultado', onclick: () => ctx.navega('final') })]
  if (!ctx.sala.meus.includes(p.vez)) return [el('p', { textContent: `Esperando ${ctx.nome(p.vez)}.` })]
  const joga = (acao: { tipo: 'girar' } | { tipo: 'escolher'; opcao: string }) => ctx.pede({ tipo: 'jogar', turno: p.turno, acao })
  if (p.etapa === 'girar') return [el('button', { textContent: 'Girar a roleta', onclick: () => joga({ tipo: 'girar' }) })]
  return p.opcoes.map((o) => el('button', { textContent: legenda(p.etapa, o), onclick: () => joga({ tipo: 'escolher', opcao: o.id }) }))
}
