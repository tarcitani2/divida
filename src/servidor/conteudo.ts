import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { Economia, Mapa, Personagem, Situacao, type Conteudo } from '../contratos/conteudo.ts'

/** Lê e confere os JSON de `conteudo/`. Arquivo errado derruba já na abertura, com o motivo. */
export function leConteudo(raiz: string): Conteudo {
  const pasta = join(raiz, 'conteudo')
  const le = (arquivo: string): unknown => JSON.parse(readFileSync(join(pasta, arquivo), 'utf8'))
  return {
    mapa: Mapa.parse(le('mapa.json')),
    economia: Economia.parse(le('economia.json')),
    personagens: z.array(Personagem).min(12).parse(le('personagens.json')),
    situacoes: readdirSync(join(pasta, 'situacoes'))
      .filter((a) => a.endsWith('.json'))
      .sort()
      .map((a) => Situacao.parse(le(`situacoes/${a}`))),
  }
}
