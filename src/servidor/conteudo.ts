import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { Cenario, Economia, Mapa, Personagem, Profissao, Situacao, type Conteudo } from '../contratos/conteudo.ts'

/** Lê e confere os JSON de `conteudo/`. Arquivo errado derruba já na abertura, com o motivo. */
export function leConteudo(raiz: string): Conteudo {
  const pasta = join(raiz, 'conteudo')
  const le = (arquivo: string): unknown => JSON.parse(readFileSync(join(pasta, arquivo), 'utf8'))
  const lista = (sub: string) => readdirSync(join(pasta, sub)).filter((a) => a.endsWith('.json')).sort().map((a) => le(`${sub}/${a}`))
  const cenarios = new Map(lista('cenarios').map((x) => Cenario.parse(x)).map((c) => [c.id, c]))
  const cenario = (id: string, quem: string) => {
    const c = cenarios.get(id)
    if (!c) throw new Error(`${quem}: cenário ${id} não existe`)
    return c
  }
  return {
    mapa: Mapa.parse(le('mapa.json')),
    economia: Economia.parse(le('economia.json')),
    personagens: z.array(Personagem).min(12).parse(le('personagens.json')),
    situacoes: lista('situacoes').map((x) => {
      const { montagem, ...s } = Situacao.parse(x)
      return { ...s, cena: { ...montagem, cenario: cenario(montagem.cenario, s.id) } }
    }),
    // toda profissão chega do mesmo jeito: o objeto do ofício despenca no colo da pessoa
    profissoes: lista('profissoes').map((x) => {
      const { cenario: onde, ...p } = Profissao.parse(x)
      const objeto = { peca: p.objeto, movimento: 'cai-do-alto', virada: true, x: 204, y: 190, escala: 2.4, rodas: [] }
      return { ...p, cena: { cenario: cenario(onde, p.id), objetos: [objeto], ator: { antes: 'pensa', susto: 'cima', depois: 'comemora', x: 204 }, som: { virada: 'pancada-mole' } } }
    }),
  }
}
