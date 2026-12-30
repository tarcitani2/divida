// O repositório é público: impede que chave, senha ou arquivo de ambiente entre num commit.
import { execFileSync } from 'node:child_process'

const git = (...a) => execFileSync('git', a, { encoding: 'buffer', maxBuffer: 1 << 28 })
const arquivos = git('ls-files', '-z').toString().split('\0').filter(Boolean)
const erros = []
for (const f of arquivos) {
  if (/(^|\/)(chaves\/|\.env)|\.(pem|key)$/.test(f)) { erros.push(`${f}: chave não entra`); continue }
  const b = git('show', `:${f}`)
  if (b.includes(0)) continue
  if (/gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----\s+[A-Za-z0-9+/]/.test(b.toString('utf8'))) erros.push(`${f}: parece ter uma chave dentro`)
}
if (erros.length) {
  console.error(`Não pode ir para o repositório público:\n- ${erros.slice(0, 20).join('\n- ')}`)
  process.exit(1)
}
console.log(`${arquivos.length} arquivos conferidos: nenhuma chave.`)
