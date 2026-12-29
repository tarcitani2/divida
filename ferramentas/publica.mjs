// Testa, monta o instalador e cria a publicação no GitHub como RASCUNHO. Ninguém recebe nada até ela ser publicada.
import { execSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'

const roda = (comando) => execSync(comando, { stdio: 'inherit' })
const le = (comando) => execSync(comando, { encoding: 'utf8' }).trim()
const para = (motivo) => { console.error(motivo); process.exit(1) }

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const etiqueta = `v${version}`
if (le('git status --porcelain')) para('Há mudanças sem commit.')
if (new RegExp(`^## ${version.replaceAll('.', '\\.')} \\(em construção\\)`, 'm').test(readFileSync('NOVIDADES.md', 'utf8'))) para(`Troque "em construção" pela data em NOVIDADES.md, na versão ${version}.`)
if (le(`git tag --points-at HEAD`).split('\n').every((t) => t !== etiqueta)) para(`Falta a etiqueta ${etiqueta} neste commit.`)
if (!le(`git ls-remote --tags origin ${etiqueta}`)) para(`A etiqueta ${etiqueta} ainda não foi enviada ao GitHub.`)

roda('npm run confere')
roda('npm test')
roda('npm run instalador')
const arquivos = [`divida-${version}.exe`, `divida-${version}.exe.blockmap`, 'latest.yml'].map((a) => `instalador/${a}`)
roda(`gh release create ${etiqueta} ${arquivos.join(' ')} --draft --verify-tag --title "(Dí)vida ${version}" --notes-file dist/novidades.md`)
console.log(`Rascunho ${etiqueta} criado, instalador com ${(statSync(arquivos[0]).size / 1e6).toFixed(0)} MB. Mostre à pessoa e espere o ok para publicar.`)
