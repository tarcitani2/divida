// Joga mil partidas por tamanho de mesa e mostra duração e equilíbrio. Uso: npm run simula
import { join } from 'node:path'
import { patrimonio } from '../src/regras/dinheiro.ts'
import { joga } from '../src/regras/simulacao.ts'
import { leConteudo } from '../src/servidor/conteudo.ts'

const c = leConteudo(join(import.meta.dirname, '..'))
const PARTIDAS = 1000
const oficios = new Map<string, { vezes: number; vitorias: number; soma: number }>()
let [mesas, total] = [0, 0]
const linhas = Array.from({ length: 11 }, (_, i) => {
  const jogadores = i + 2
  let turnos = 0
  let viradas = 0
  let vencedor = 0
  for (let s = 0; s < PARTIDAS; s++) {
    const r = joga(jogadores, s, c)
    turnos += r.partida.turno
    const maior = Math.max(...r.partida.jogadores.map(patrimonio))
    for (const j of r.partida.jogadores) {
      const o = oficios.get(j.profissao ?? 'nenhuma') ?? { vezes: 0, vitorias: 0, soma: 0 }
      oficios.set(j.profissao ?? 'nenhuma', { vezes: o.vezes + 1, vitorias: o.vitorias + Number(patrimonio(j) === maior) * jogadores, soma: o.soma + patrimonio(j) })
      mesas++
      total += patrimonio(j)
    }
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

// 1 é a média da mesa; nenhuma profissão pode passar de 1,5
console.table(
  [...oficios].map(([profissao, { vezes, vitorias, soma }]) => ({ profissao, 'patrimônio': Math.round(soma / vezes), 'contra a média': +(soma / vezes / (total / mesas)).toFixed(2), 'vence (1 é o justo)': +(vitorias / vezes).toFixed(2) })).sort((a, b) => b['contra a média'] - a['contra a média']),
)
