// Recusa mensagem de commit fora do padrão de docs/receitas/commit.md.
import { readFileSync } from 'node:fs'

const TIPOS = ['novo', 'corrige', 'conteudo', 'arte', 'som', 'docs', 'teste', 'organiza', 'desempenho', 'config']
const INGLES = /^(add|adds|added|fix|fixes|fixed|update|updates|updated|remove|removes|removed|create|creates|created|implement|implements|refactor|change|changes|improve|improves|initial)\b/i
const ASSINATURA = /^co-authored-by:.*(claude|anthropic|gemini|openai|chatgpt|codex|copilot|cursor)|generated (with|by)|gerado (com|por)|claude\.ai\/|^claude-session:/i
const linhas = readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => !l.startsWith('#'))
const titulo = (linhas.find((l) => l.trim()) ?? '').trimEnd()

// rascunhos que o Git junta depois; Merge e Revert precisam de mensagem em português
if (/^(fixup!|squash!)/.test(titulo)) process.exit(0)

const erros = []
const m = titulo.match(/^([^\s(:]+)(?:\(([^)]*)\))?: (.+)$/)
if (!m) erros.push('O título precisa ser "tipo(área): o que muda". A área é opcional.')
else {
  if (!TIPOS.includes(m[1])) erros.push(`Tipo "${m[1]}" não existe. Use: ${TIPOS.join(', ')}.`)
  if (m[2] === '') erros.push('Área vazia: escreva a área ou tire os parênteses.')
  if (INGLES.test(m[3])) erros.push('Escreva em português do Brasil.')
}
if ([...titulo].length > 72) erros.push(`Título com ${[...titulo].length} letras; o limite é 72.`)
if (titulo.endsWith('.')) erros.push('Tire o ponto final do título.')
const i = linhas.indexOf(linhas.find((l) => l.trim()))
if (linhas[i + 1]?.trim()) erros.push('Deixe uma linha em branco depois do título.')

if (linhas.some((l) => ASSINATURA.test(l.trim().replace(/^\W+/, '')))) erros.push('IA não assina commit: tire a coautoria, o "gerado com" ou o link da conversa.')

if (erros.length) {
  console.error(`Commit recusado: ${titulo || '(vazio)'}\n- ${erros.join('\n- ')}\nPadrão: docs/receitas/commit.md`)
  process.exit(1)
}
