// Junta o repositório inteiro num zip que roda em outro Windows sem instalar nada e sem administrador:
// código com o histórico, dependências, o Node e o jogo já montado. Só entra o que está em commit; `turma/` fica de fora.
import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const RAIZ = join(import.meta.dirname, '..')
const { version } = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'))
const NOME = `divida-${version}-portatil`
const DESTINO = join(RAIZ, 'portatil', NOME)
const ZIP = `${DESTINO}.zip`
const git = (onde, ...a) => execFileSync('git', a, { cwd: onde, encoding: 'utf8' }).trim()

if (git(RAIZ, 'status', '--porcelain')) console.warn('Atenção: há mudanças sem commit, e elas não entram.')
rmSync(DESTINO, { recursive: true, force: true })
rmSync(ZIP, { force: true })
mkdirSync(join(RAIZ, 'portatil'), { recursive: true })

// um clone só tem o que está nos ramos: arquivo solto, partida salva e pasta privada não vêm junto.
// `--no-local` importa: sem ele, o Git copia até objeto que nunca entrou em commit
git(RAIZ, 'clone', '--quiet', '--no-local', '.', DESTINO)
git(DESTINO, 'remote', 'set-url', 'origin', git(RAIZ, 'remote', 'get-url', 'origin'))
git(DESTINO, 'config', 'core.hooksPath', 'ferramentas/git')
writeFileSync(join(DESTINO, '.git/info/exclude'), '/node/\n/dados/\n/*.cmd\n/LEIA-PRIMEIRO.txt\n')

cpSync(join(RAIZ, 'node_modules'), join(DESTINO, 'node_modules'), { recursive: true, filter: (p) => !/node_modules[\\/]\.vite/.test(p) })
const node = join(DESTINO, 'node')
const npm = join('node_modules', 'npm')
mkdirSync(node)
copyFileSync(process.execPath, join(node, 'node.exe'))
for (const a of ['npm.cmd', 'npx.cmd']) copyFileSync(join(dirname(process.execPath), a), join(node, a))
cpSync(join(dirname(process.execPath), npm), join(node, npm), { recursive: true })
// cifrado, igual ao que vai no instalador
if (existsSync(join(RAIZ, 'turma.pacote'))) copyFileSync(join(RAIZ, 'turma.pacote'), join(DESTINO, 'turma.pacote'))

// montar já com o Node e as dependências de dentro prova que a cópia se basta
for (const passo of ['ferramentas/monta.mjs', 'ferramentas/celular/monta.mjs']) execFileSync(join(node, 'node.exe'), [passo], { cwd: DESTINO, stdio: 'inherit' })

const atalho = (nome, ...linhas) =>
  writeFileSync(join(DESTINO, `${nome}.cmd`), ['@echo off', 'cd /d "%~dp0"', 'if not exist node\\node.exe (echo Extraia o zip inteiro antes de abrir. & pause & exit /b 1)', 'set "PATH=%~dp0node;%PATH%"', ...linhas, ''].join('\r\n'))
const JOGO = 'start "" "node_modules\\electron\\dist\\electron.exe" .'
const DADOS = 'set "DIVIDA_DADOS=%~dp0dados"'
atalho('Jogar', DADOS, JOGO)
atalho('Modo teste', DADOS, `${JOGO} --teste`)
atalho('Celular', 'start "" "dist\\celular\\index.html"')
atalho('Programar', 'echo Node e npm prontos nesta janela. Exemplos: npm test, npm run dev', 'cmd /k')
writeFileSync(
  join(DESTINO, 'LEIA-PRIMEIRO.txt'),
  `\ufeff(Dí)vida ${version}, versão portátil

Extraia o zip inteiro numa pasta sua, de nome curto (por exemplo, C:\\Users\\voce\\divida). Não precisa instalar nada nem de administrador.

Jogar.cmd        abre o jogo
Modo teste.cmd   abre direto no modo teste
Celular.cmd      abre no navegador, numa moldura de celular
Programar.cmd    abre uma janela com Node e npm prontos: npm test, npm run dev

As partidas ficam na pasta "dados", aqui dentro. Para tirar do PC, apague a pasta.
O Windows pode avisar que o aplicativo é desconhecido: "Mais informações" e "Executar assim mesmo".
Esta versão não se atualiza sozinha. Usar o Git exige ter o Git no PC.
`.replaceAll('\n', '\r\n'),
)
// o 7-Zip vem com o electron-builder e usa todos os núcleos; o tar do Windows faz o mesmo zip, bem mais devagar
const sete = join(RAIZ, 'node_modules/electron-winstaller/vendor/7z.exe')
if (existsSync(sete)) execFileSync(sete, ['a', '-tzip', '-mx=5', '-mmt=on', '-bso0', '-bsp0', ZIP, NOME], { cwd: join(RAIZ, 'portatil') })
else execFileSync(join(process.env.SystemRoot, 'System32/tar.exe'), ['-a', '-cf', ZIP, '-C', join(RAIZ, 'portatil'), NOME])
console.log(`Pronto: ${ZIP}, ${(statSync(ZIP).size / 1e6).toFixed(0)} MB.`)
