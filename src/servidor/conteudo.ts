import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { Cenario, Economia, Mapa, Personagem, Situacao, type Conteudo } from '../contratos/conteudo.ts'

/** Lê e confere os JSON de `conteudo/`. Arquivo errado derruba já na abertura, com o motivo. */
export function leConteudo(raiz: string): Conteudo {
  const pasta = join(raiz, 'conteudo')
  const le = (arquivo: string): unknown => JSON.parse(readFileSync(join(pasta, arquivo), 'utf8'))
  const lista = (sub: string) => readdirSync(join(pasta, sub)).filter((a) => a.endsWith('.json')).sort().map((a) => le(`${sub}/${a}`))
  const cenarios = new Map(lista('cenarios').map((x) => Cenario.parse(x)).map((c) => [c.id, c]))
  return {
    mapa: Mapa.parse(le('mapa.json')),
    economia: Economia.parse(le('economia.json')),
    personagens: z.array(Personagem).min(12).parse(le('personagens.json')),
    situacoes: lista('situacoes').map((x) => {
      const { montagem, ...s } = Situacao.parse(x)
      const cenario = cenarios.get(montagem.cenario)
      if (!cenario) throw new Error(`Situação ${s.id}: cenário ${montagem.cenario} não existe`)
      return { ...s, cena: { ...montagem, cenario } }
    }),
  }
}
