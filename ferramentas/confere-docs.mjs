// Confere a documentação: caminho citado que não existe e arquivo que passou do tamanho.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const RAIZ = join(import.meta.dirname, '..')
const LIMITE = { 'AGENTS.md': 90, 'docs/estado/ATUAL.md': 40, padrao: 150 }
const problemas = []

const lista = (pasta) =>
  readdirSync(pasta).flatMap((nome) => {
    const p = join(pasta, nome)
    if (['node_modules', '.git', 'turma', 'dist', 'instalador', 'portatil'].includes(nome)) return []
    return statSync(p).isDirectory() ? lista(p) : p.endsWith('.md') ? [p] : []
  })

let total = 0
for (const arquivo of lista(RAIZ)) {
  const nome = relative(RAIZ, arquivo).replaceAll('\\', '/')
  const texto = readFileSync(arquivo, 'utf8')
  const linhas = texto.trimEnd().split('\n').length
  const limite = LIMITE[nome] ?? LIMITE.padrao
  total += texto.length
  if (linhas > limite) problemas.push(`${nome}: ${linhas} linhas (limite ${limite})`)
  for (const [, caminho] of texto.matchAll(/`((?:docs|src|conteudo|turma|arte|som|ferramentas)\/[\w./-]*\.(?:md|json|py|mjs|cjs|js))`/g))
    if (!(caminho.startsWith('turma/') && !existsSync(join(RAIZ, 'turma'))) && !existsSync(join(RAIZ, caminho))) problemas.push(`${nome}: não existe ${caminho}`)
}

const inicio = readFileSync(join(RAIZ, 'AGENTS.md'), 'utf8').length + readFileSync(join(RAIZ, 'docs/estado/ATUAL.md'), 'utf8').length
console.log(`Documentação inteira: ~${Math.round(total / 3.5)} tokens. Lida em toda tarefa: ~${Math.round(inicio / 3.5)}.`)
if (problemas.length) {
  console.error(problemas.join('\n'))
  process.exit(1)
}
console.log('Tudo certo.')
