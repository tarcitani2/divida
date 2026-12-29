// Joga mil partidas por tamanho de mesa e mostra duração e equilíbrio. Uso: npm run simula
import { join } from 'node:path'
import { joga } from '../src/regras/simulacao.ts'
import { leConteudo } from '../src/servidor/conteudo.ts'

const c = leConteudo(join(import.meta.dirname, '..'))
const PARTIDAS = 1000
const linhas = Array.from({ length: 11 }, (_, i) => {
  const jogadores = i + 2
  let turnos = 0
  let viradas = 0
  let vencedor = 0
  for (let s = 0; s < PARTIDAS; s++) {
    const r = joga(jogadores, s, c)
    turnos += r.partida.turno
    viradas += Number(r.viradaDoUltimo)
    vencedor += Math.max(...r.partida.jogadores.map((j) => j.dinheiro - j.divida))
  }
  return {
    jogadores,
    'turnos (média)': Math.round(turnos / PARTIDAS),
    'último da metade vence': `${((100 * viradas) / PARTIDAS).toFixed(1)}%`,
    'patrimônio de quem vence': Math.round(vencedor / PARTIDAS),
  }
})
console.table(linhas)
