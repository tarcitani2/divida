import type { Conteudo } from '../contratos/conteudo.ts'
import { jogadorDe, type Jogada } from './jogada.ts'
import { retira, sorteia, sorteiaInteiro } from './sorteio.ts'

type Situacao = Conteudo['situacoes'][number]
export type DoTipo<T extends Situacao['tipo']> = Situacao & { tipo: T }

/** Tira uma situação do tipo pedido. Nenhuma volta antes de a lista rodar, e ao voltar vem com outra variação. */
export function tira<T extends Situacao['tipo']>({ p, c }: Jogada, tipo: T, lado?: 'ganha' | 'perde') {
  const { profissao } = jogadorDe(p, p.vez)
  const todas = c.situacoes.filter((s): s is DoTipo<T> => s.tipo === tipo && (!lado || (s.tipo === 'reviravolta' && s.lado === lado)))
  const naMesa = () => todas.filter((s) => p.baralho.includes(s.id))
  const deTodos = () => naMesa().filter((s) => !s.profissoes.length)
  if (!deTodos().length) p.baralho = [...new Set([...p.baralho, ...todas.map((s) => s.id)])]
  const proprias = naMesa().filter((s) => s.profissoes.includes(profissao ?? ''))
  const internas = deTodos().filter((s) => s.interna)
  const s = retira(p, proprias.length && sorteia(p) < c.economia.propria ? proprias : internas.length ? internas : deTodos())
  p.baralho = p.baralho.filter((id) => id !== s.id)
  const antes = p.versoes[s.id]
  const versao = antes === undefined ? sorteiaInteiro(p, 0, s.versoes.length - 1) : (antes + 1) % s.versoes.length
  p.versoes[s.id] = versao
  return { s, versao, texto: s.versoes[versao] as DoTipo<T>['versoes'][number] }
}

/** O texto de uma aposta ou mista já sorteada, que espera a escolha. */
export function dilemaDe(c: Conteudo, { situacao, versao }: { situacao: string; versao: number }) {
  const escolhas = c.situacoes.filter((x): x is DoTipo<'aposta' | 'mista'> => x.tipo === 'aposta' || x.tipo === 'mista')
  // partida salva com piada interna e pacote trancado: entra outra no lugar
  const s = escolhas.find((x) => x.id === situacao) ?? escolhas[0]!
  return { s, texto: s.versoes[versao % s.versoes.length]! }
}
