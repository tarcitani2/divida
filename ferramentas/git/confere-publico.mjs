// Impede que algo dos amigos entre no repositório público: pasta, arquivo copiado, nome ou chave.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const git = (...a) => execFileSync('git', a, { encoding: 'buffer', maxBuffer: 1 << 28 })
const resumo = (b) => createHash('sha256').update(b).digest('hex')
const anda = (p) => readdirSync(p).flatMap((n) => (n === '.git' ? [] : statSync(join(p, n)).isDirectory() ? anda(join(p, n)) : [join(p, n)]))
const arquivos = git('ls-files', '-z').toString().split('\0').filter(Boolean)
const temTurma = existsSync('turma/personagens.json')
const nomes = temTurma ? JSON.parse(readFileSync('turma/personagens.json', 'utf8')).map((p) => p.nome).filter((n) => n !== 'Gustavo') : []
const NOME = nomes.length ? new RegExp(`(?<![\\p{L}])(${nomes.join('|')})(?![\\p{L}])`, 'iu') : null
// material binário da turma, menos a fonte e o chão, que não mostram ninguém
const deles = new Set(temTurma ? anda('turma').filter((f) => /\.(webp|png|jpe?g|mp3|wav|m4a|ogg)$/i.test(f)).map((f) => resumo(readFileSync(f))) : [])
const erros = []
for (const f of arquivos) {
  if (/^turma(\/|$)/.test(f)) { erros.push(`${f}: a pasta turma é privada`); continue }
  if (/(^|\/)(chaves\/|\.env)|\.(pem|key|pacote)$/.test(f)) { erros.push(`${f}: chave ou pacote cifrado não entra`); continue }
  const b = git('show', `:${f}`)
  if (deles.has(resumo(b))) erros.push(`${f}: é cópia de um arquivo da turma`)
  if (b.includes(0)) continue
  const t = b.toString('utf8')
  if (/gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----\s+[A-Za-z0-9+/]/.test(t)) erros.push(`${f}: parece ter uma chave dentro`)
  const m = NOME && t.match(NOME)
  if (m) erros.push(`${f}: cita "${m[1]}"`)
}
if (!temTurma) console.warn('Aviso: sem a pasta turma, não dá para conferir nomes e rostos.')
if (erros.length) {
  console.error(`Não pode ir para o repositório público:\n- ${erros.slice(0, 20).join('\n- ')}`)
  process.exit(1)
}
console.log(`${arquivos.length} arquivos conferidos: nada dos amigos.`)
