import { defineConfig } from 'vitest/config'

// separado do vite.config.ts para os testes não ligarem o servidor do jogo
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } })
