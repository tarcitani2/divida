// Monta o jogo inteiro em duas páginas avulsas, dentro de uma moldura de celular: dist/celular/. Sem sala online.
import { execFile } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'
import { leConteudo } from '../../src/servidor/conteudo.ts'
import { leTurma } from '../../src/servidor/turma.ts'

const AQUI = import.meta.dirname
const RAIZ = join(AQUI, '../..')
const [OBRA, SAIDA] = [join(RAIZ, 'dist/celular-obra'), join(RAIZ, 'dist/celular')]
const { version } = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'))
const embute = (dados) => `JSON.parse(${JSON.stringify(JSON.stringify(dados))})`
const conteudo = `export default ${embute(leConteudo(RAIZ))}\nexport const turma = ${embute(leTurma(RAIZ))}`

/** Troca um trecho que precisa existir: se o jogo mudar, a montagem reclama em vez de sair quebrada. */
const troca = (texto, de, para) => {
  const novo = texto.replace(de, para)
  if (novo === texto) throw new Error(`Não achei ${de}`)
  return novo
}
await build({
  configFile: false,
  root: AQUI,
  base: './',
  publicDir: false,
  logLevel: 'warn',
  define: { __VERSAO__: JSON.stringify(version) },
  resolve: { alias: { 'node:crypto': join(AQUI, 'cripto.ts') } },
  build: {
    outDir: OBRA,
    emptyOutDir: true,
    assetsInlineLimit: 1e9,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 1e5,
    rolldownOptions: { input: join(AQUI, 'jogo.html'), output: { codeSplitting: false } },
  },
  plugins: [
    {
      name: 'jogo-avulso',
      enforce: 'pre',
      resolveId: (id) => (id === 'virtual:conteudo' ? '\0conteudo' : null),
      load: (id) => (id === '\0conteudo' ? conteudo : null),
      transform(codigo, id) {
        if (id.includes('menus/tema.css')) return troca(codigo, '/fonte.woff2', '../publico/fonte.woff2')
        if (id.endsWith('src/tela/inicio.ts')) return troca(codigo, /^const DAQUI = .*$/m, "const DAQUI = 'ws://aqui/ws'")
      },
    },
  ],
})
// junta tudo numa página só: aberta do disco ou de uma página privada, ela não busca nada fora
const peca = (_, arquivo) => readFileSync(join(OBRA, arquivo), 'utf8')
let programa = ''
let pagina = troca(readFileSync(join(OBRA, 'jogo.html'), 'utf8'), /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (...a) => ((programa = peca(...a)), ''))
pagina = troca(pagina, /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (...a) => `<style>${peca(...a)}</style>`)
pagina = troca(pagina, '</body>', () => `<script type="module">${programa.replaceAll('</script', '<\\/script')}</script></body>`)
rmSync(OBRA, { recursive: true })
mkdirSync(SAIDA, { recursive: true })
writeFileSync(join(SAIDA, 'jogo.html'), pagina)
copyFileSync(join(AQUI, 'moldura.html'), join(SAIDA, 'index.html'))
console.log(`Celular montado: ${join(SAIDA, 'index.html')}, ${(pagina.length / 1e6).toFixed(1)} MB.`)
if (process.argv.includes('--abre')) execFile('cmd', ['/c', 'start', '', join(SAIDA, 'index.html')])
