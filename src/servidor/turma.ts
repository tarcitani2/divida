import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { Personagem } from '../contratos/conteudo.ts'
import { Folha } from '../contratos/turma.ts'
import type { TurmaPronta } from './amigos.ts'
import { preparaInternas } from './conteudo.ts'

/** Lê e confere os amigos em `turma/`. Arquivo errado derruba já na abertura, com o motivo. */
export function leTurma(raiz: string): TurmaPronta {
  const pasta = join(raiz, 'turma')
  const le = (arquivo: string): unknown => JSON.parse(readFileSync(join(pasta, arquivo), 'utf8'))
  const personagens = z.array(Personagem).min(1).max(12).parse(le('personagens.json'))
  const folha = Folha.parse(le('pacote/folha.json'))
  const falta = personagens.filter((p) => !folha.corpos[p.id])
  if (falta.length) throw new Error(`Sem corpo na folha: ${falta.map((p) => p.nome).join(', ')}. Rode python turma/ferramentas/monta-pacote.py`)
  const internas = join(pasta, 'situacoes')
  return {
    personagens,
    folha,
    imagem: readFileSync(join(pasta, 'pacote/folha.webp')).toString('base64'),
    situacoes: existsSync(internas) ? preparaInternas(raiz, readdirSync(internas).filter((a) => a.endsWith('.json')).map((a) => le(`situacoes/${a}`))) : [],
  }
}
