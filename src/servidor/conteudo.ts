import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { Cenario, Economia, Mapa, Personagem, Profissao, Situacao, type Conteudo, type SituacaoPronta } from '../contratos/conteudo.ts'

type Cenarios = Map<string, z.infer<typeof Cenario>>
const cenarioDe = (cenarios: Cenarios, id: string, quem: string) => {
  const c = cenarios.get(id)
  if (!c) throw new Error(`${quem}: cenário ${id} não existe`)
  return c
}
const leCenarios = (raiz: string): Cenarios => new Map(lista(raiz, 'cenarios').map((x) => Cenario.parse(x)).map((c) => [c.id, c]))
const le = (raiz: string, arquivo: string): unknown => JSON.parse(readFileSync(join(raiz, 'conteudo', arquivo), 'utf8'))
const lista = (raiz: string, sub: string) => readdirSync(join(raiz, 'conteudo', sub)).filter((a) => a.endsWith('.json')).sort().map((a) => le(raiz, `${sub}/${a}`))

/** Confere uma situação e junta o texto principal com as variações. */
function prepara(x: unknown, cenarios: Cenarios): SituacaoPronta {
  const s = Situacao.parse(x)
  const { id, profissoes, interna } = s
  const comum = { id, profissoes, interna, cena: { ...s.montagem, cenario: cenarioDe(cenarios, s.montagem.cenario, id) } }
  const versoes = [s, ...s.variacoes]
  if (s.tipo === 'sorte') return { ...comum, tipo: s.tipo, versoes: (versoes as (typeof s)[]).map(({ titulo, fala, efeito }) => ({ titulo, fala, dinheiro: efeito.dinheiro })) }
  if (s.tipo === 'reviravolta') return { ...comum, tipo: s.tipo, lado: s.lado, versoes: (versoes as (typeof s)[]).map(({ titulo, fala }) => ({ titulo, fala })) }
  return { ...comum, tipo: s.tipo, versoes: (versoes as (typeof s)[]).map(({ titulo, pergunta, opcoes, seguro, ganhou, perdeu }) => ({ titulo, pergunta, opcoes, seguro, ganhou, perdeu })) }
}

/** As piadas internas chegam dentro do pacote da turma, com os cenários e as peças daqui. */
export const preparaInternas = (raiz: string, situacoes: unknown[]): SituacaoPronta[] => {
  const cenarios = leCenarios(raiz)
  return situacoes.map((x) => ({ ...prepara(x, cenarios), interna: true }))
}

/** Lê e confere os JSON de `conteudo/`. Arquivo errado derruba já na abertura, com o motivo. */
export function leConteudo(raiz: string): Conteudo {
  const cenarios = leCenarios(raiz)
  return {
    mapa: Mapa.parse(le(raiz, 'mapa.json')),
    economia: Economia.parse(le(raiz, 'economia.json')),
    personagens: z.array(Personagem).min(12).parse(le(raiz, 'personagens.json')),
    situacoes: lista(raiz, 'situacoes').map((x) => prepara(x, cenarios)),
    // toda profissão chega do mesmo jeito: o objeto do ofício despenca no colo da pessoa
    profissoes: lista(raiz, 'profissoes').map((x) => {
      const { cenario, ...p } = Profissao.parse(x)
      const objeto = { peca: p.objeto, movimento: 'cai-do-alto', virada: true, x: 204, y: 190, escala: 2.4, rodas: [] }
      return { ...p, cena: { cenario: cenarioDe(cenarios, cenario, p.id), objetos: [objeto], ator: { antes: 'pensa', susto: 'cima', depois: 'comemora', x: 204 }, som: { virada: 'pancada-mole' } } }
    }),
  }
}
