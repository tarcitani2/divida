// Falha se alguém furar "Quem pode usar quem", de docs/arquitetura/visao-geral.md.
import { globSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { expect, test } from 'vitest'

const SRC = import.meta.dirname
const PODE: Record<string, string[]> = {
  contratos: [],
  regras: ['contratos'],
  servidor: ['contratos', 'regras'],
  app: ['contratos', 'servidor'],
  tela: ['contratos'],
}
const COMUNS = ['nucleo', 'personagens', 'ratos', 'som']
const barra = (p: string) => p.replaceAll('\\', '/')
const arquivos = globSync('**/*.ts', { cwd: SRC }).map(barra).filter((a) => a.includes('/') && !/teste?\.ts$/.test(a))
const alvos = (arquivo: string, texto: string) =>
  [...texto.matchAll(/(?:from|import\(?)\s*'(\.[^']+)'/g)].map((m) => barra(relative(SRC, join(SRC, dirname(arquivo), m[1]!))))

test('cada pasta só importa o que pode', () => {
  expect(arquivos.length).toBeGreaterThan(5)
  const erros: string[] = []
  for (const arquivo of arquivos) {
    const [pasta, sub] = arquivo.split('/') as [string, string]
    for (const alvo of alvos(arquivo, readFileSync(join(SRC, arquivo), 'utf8'))) {
      if (pasta === 'tela' && /^\.\.\/(arte\/folhas|conteudo\/falas)\//.test(alvo)) continue
      const [outra, outraSub] = alvo.split('/') as [string, string]
      const permitido = outra === pasta || PODE[pasta]?.includes(outra)
      const vizinha = pasta === 'tela' && outra === 'tela' && arquivo.split('/').length > 2 && alvo.split('/').length > 2
      if (!permitido || (vizinha && sub !== outraSub && !COMUNS.includes(outraSub))) erros.push(`${arquivo} importa ${alvo}`)
    }
  }
  expect(erros).toEqual([])
})

test('as regras não conhecem relógio, sorteio próprio, arquivo nem rede', () => {
  const erros = arquivos
    .filter((a) => a.startsWith('regras/'))
    .filter((a) => /\bDate\b|Math\.random|from 'node:|\bfetch\b|\bdocument\b|setTimeout/.test(readFileSync(join(SRC, a), 'utf8')))
  expect(erros).toEqual([])
})
