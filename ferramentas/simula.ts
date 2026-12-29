// Joga milhares de partidas e responde se o jogo está justo. Uso: npm run simula [partidas por mesa]
import { join } from 'node:path'
import { TEMPOS } from '../src/contratos/tempos.ts'
import { patrimonio } from '../src/regras/dinheiro.ts'
import { joga, type Estilo } from '../src/regras/simulacao.ts'
import { leConteudo } from '../src/servidor/conteudo.ts'

const c = leConteudo(join(import.meta.dirname, '..'))
const PARTIDAS = Number(process.argv[2] ?? 600)
const MESAS = [2, 3, 4, 6, 9, 12]
const pct = (n: number) => `${(100 * n).toFixed(0)}%`
/** Conta vitórias por rótulo. 1 é o justo: ganhar tanto quanto qualquer outro da mesa. */
function placar() {
  const m = new Map<string, { vezes: number; vitorias: number; soma: number; media: number }>()
  return {
    anota(rotulo: string, venceu: boolean, jogadores: number, total: number, media: number) {
      const o = m.get(rotulo) ?? { vezes: 0, vitorias: 0, soma: 0, media: 0 }
      m.set(rotulo, { vezes: o.vezes + 1, vitorias: o.vitorias + Number(venceu) * jogadores, soma: o.soma + total, media: o.media + media })
    },
    mostra: (nome: string) => console.table([...m].map(([r, o]) => ({ [nome]: r, 'contra a média': +(o.soma / o.media).toFixed(2), 'vence (1 é o justo)': +(o.vitorias / o.vezes).toFixed(2) })).sort((a, b) => b['contra a média'] - a['contra a média'])),
  }
}
const oficios = placar()
const vezes = placar()
const jeitos = placar()
const CENA = (TEMPOS.fecha + TEMPOS.monta + TEMPOS.plateia + TEMPOS.resultado + TEMPOS.volta) / 1000

console.table(
  MESAS.map((n) => {
    const s = { turnos: 0, viradas: 0, trocas: 0, devendo: 0, repetidas: 0, cenas: 0, minutos: 0, vence: 0, ultimo: 0, chegou: 0 }
    for (let i = 0; i < PARTIDAS; i++) {
      const { partida: p, vencedores, viradaDoUltimo, trocasDeLider } = joga(n, i, c)
      const contas = p.jogadores.map(patrimonio)
      const media = contas.reduce((a, b) => a + b, 0) / n
      const cenas = p.extrato.filter((x) => ['sorte', 'aposta', 'mista', 'reviravolta'].includes(x.motivo)).length + n
      const jogos = p.minigames
      s.turnos += p.turno
      s.viradas += Number(viradaDoUltimo)
      s.trocas += trocasDeLider
      s.devendo += p.jogadores.filter((j) => j.divida).length / n
      s.cenas += cenas
      s.minutos += (p.turno * 6 + cenas * CENA + jogos * 22) / 60
      s.vence += Math.max(...contas)
      s.ultimo += Math.min(...contas)
      s.chegou += Number(vencedores.includes(p.chegadas[0]!))
      p.jogadores.forEach((j, k) => {
        oficios.anota(j.profissao ?? 'nenhuma', vencedores.includes(j.id), n, contas[k]!, media)
        const vez = p.ordem.indexOf(j.id)
        vezes.anota(vez === 0 ? 'primeiro' : vez === n - 1 ? 'último' : 'do meio', vencedores.includes(j.id), n, contas[k]!, media)
      })
    }
    const m = (v: number) => v / PARTIDAS
    return { mesa: n, turnos: Math.round(m(s.turnos)), minutos: Math.round(m(s.minutos)), 'último da metade vence': pct(m(s.viradas)), justo: pct(1 / n), 'trocas de líder': Math.round(m(s.trocas)), 'terminam devendo': pct(m(s.devendo)), 'quem chega 1º vence': pct(m(s.chegou)), 'patrimônio de quem vence': Math.round(m(s.vence)), 'do último': Math.round(m(s.ultimo)) }
  }),
)
oficios.mostra('profissão') // nenhuma pode passar de 1,5
vezes.mostra('ordem de jogada')

// um de cada jeito na mesma mesa: nenhum pode ser sempre a resposta certa
const ESTILOS: [string, Estilo][] = [
  ['rua, seguro', { caminho: 'rua', risco: 0 }],
  ['rua, arriscado', { caminho: 'rua', risco: 1 }],
  ['passarela, seguro', { caminho: 'passarela', risco: 0 }],
  ['passarela, arriscado', { caminho: 'passarela', risco: 1 }],
]
for (let i = 0; i < PARTIDAS * 4; i++) {
  // troca as cadeiras a cada partida
  const mesa = ESTILOS.map((_, k) => ESTILOS[(k + i) % 4]!)
  const { partida: p, vencedores } = joga(4, i, c, mesa.map(([, e]) => e))
  const contas = p.jogadores.map(patrimonio)
  p.jogadores.forEach((j, k) => jeitos.anota(mesa[k]![0], vencedores.includes(j.id), 4, contas[k]!, contas.reduce((a, b) => a + b, 0) / 4))
}
jeitos.mostra('jeito de jogar')
