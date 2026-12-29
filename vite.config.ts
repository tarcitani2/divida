import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { ligaServidor } from './src/servidor/servidor.ts'

/** No modo de desenvolvimento, liga o servidor do jogo junto. Porta livre: ao reiniciar, o antigo ainda está de pé. */
function servidorDoJogo(): Plugin {
  let jogo: Awaited<ReturnType<typeof ligaServidor>>
  return {
    name: 'servidor-do-jogo',
    apply: 'serve',
    async config() {
      const raiz = import.meta.dirname
      jogo = await ligaServidor({ raiz, dados: join(raiz, 'partidas'), portas: { particular: 0, aberta: 0 } })
      return { server: { proxy: { '/ws': { target: `ws://127.0.0.1:${jogo.porta}`, ws: true } } } }
    },
    configureServer: (vite) => void vite.httpServer?.once('close', () => jogo.desliga()),
  }
}

export default defineConfig({
  root: 'src/tela',
  base: './',
  publicDir: 'publico',
  build: { outDir: '../../dist/tela', emptyOutDir: true },
  server: { host: '127.0.0.1' },
  plugins: [servidorDoJogo()],
})
