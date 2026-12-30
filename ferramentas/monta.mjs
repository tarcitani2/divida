// Compila a tela e o app para dist/ e separa as novidades da versão para a janela de atualização.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'

const RAIZ = join(import.meta.dirname, '..')
const DE_FORA = ['electron', 'electron-updater', 'bufferutil', 'utf-8-validate']
const doApp = (arquivo, formato, saida) =>
  build({
    root: RAIZ,
    configFile: false,
    logLevel: 'warn',
    ssr: { noExternal: true, external: DE_FORA },
    build: {
      ssr: arquivo,
      outDir: 'dist/app',
      emptyOutDir: false,
      rolldownOptions: { external: DE_FORA, output: { format: formato, entryFileNames: saida } },
    },
  })

await build({ configFile: join(RAIZ, 'vite.config.ts'), logLevel: 'warn', build: { chunkSizeWarningLimit: 1500 } })
await doApp('src/app/principal.ts', 'es', 'principal.js')
await doApp('src/app/ponte.ts', 'cjs', 'ponte.cjs')

const { version } = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'))
const secao = readFileSync(join(RAIZ, 'NOVIDADES.md'), 'utf8').split(/^## /m).find((s) => s.startsWith(`${version} `))
if (!secao) throw new Error(`NOVIDADES.md não fala da versão ${version}`)
mkdirSync(join(RAIZ, 'dist'), { recursive: true })
writeFileSync(join(RAIZ, 'dist/novidades.md'), secao.split('\n').slice(1).join('\n').replaceAll('**', '').trim())
console.log(`Montado: versão ${version}.`)
