// Cifra turma/ em turma.pacote, que vai no instalador. Uso: npm run empacota
// A senha é a frase que os amigos digitam uma vez. Não fica em arquivo nenhum: anote em lugar seguro.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { Turma } from '../src/contratos/turma.ts'
import { preparaInternas } from '../src/servidor/conteudo.ts'
import { fechaPacote } from '../src/servidor/pacote.ts'

const RAIZ = join(import.meta.dirname, '..')
const PALAVRAS = 5
const le = (p: string) => JSON.parse(readFileSync(join(RAIZ, 'turma', p), 'utf8'))

const turma = Turma.parse({
  personagens: le('personagens.json'),
  folha: le('pacote/folha.json'),
  imagem: readFileSync(join(RAIZ, 'turma/pacote/folha.webp')).toString('base64'),
  situacoes: readdirSync(join(RAIZ, 'turma/situacoes')).filter((a) => a.endsWith('.json')).map((a) => le(`situacoes/${a}`)),
})
preparaInternas(RAIZ, turma.situacoes) // cenário ou texto errado aparece aqui, e não na casa de alguém
const falta = turma.personagens.filter((p) => !turma.folha.corpos[p.id])
if (falta.length) throw new Error(`Sem corpo na folha: ${falta.map((p) => p.nome).join(', ')}. Rode python turma/ferramentas/monta-pacote.py`)

const linha = createInterface({ input: process.stdin, output: process.stdout })
const senha = await linha.question(`Senha da turma (${PALAVRAS} palavras ou mais): `)
linha.close()
if (senha.trim().split(/\s+/).length < PALAVRAS) throw new Error(`Use ${PALAVRAS} palavras ou mais: o instalador é público, e senha curta se adivinha.`)
const pacote = await fechaPacote(turma, senha)
writeFileSync(join(RAIZ, 'turma.pacote'), pacote)
console.log(`turma.pacote: ${(pacote.length / 1e6).toFixed(1)} MB, ${turma.personagens.length} pessoas, ${turma.situacoes.length} piadas internas.`)
