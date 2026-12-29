import type { VistaRacha } from '../../contratos/minigame.ts'
import type { Minigame } from './minigame.ts'

interface Estado {
  jogadores: string[]
  escolhas: Record<string, 'pagar' | 'fugir'>
  resta: number
  revelado: VistaRacha['revelado']
}

/** Racha a conta: pagar ou fugir, em segredo. O garçom sempre pega um fujão. */
export const racha: Minigame<Estado, VistaRacha> = {
  id: 'racha',
  segredo: true,
  cria: (jogadores) => ({ jogadores: [...jogadores], escolhas: {}, resta: 9, revelado: null }),
  gesto(e, quem, gesto) {
    if (gesto !== 'pagar' && gesto !== 'fugir') return
    if (!e.revelado && e.jogadores.includes(quem)) e.escolhas[quem] ??= gesto
  },
  passa(e, s, acaso) {
    if (e.revelado) return
    e.resta -= s
    if (e.resta > 0 && e.jogadores.some((id) => !e.escolhas[id])) return
    // quem não decidiu fica com a conta na mão
    const fujoes = e.jogadores.filter((id) => e.escolhas[id] === 'fugir')
    const pego = fujoes[Math.floor(acaso() * fujoes.length)]
    const todos = fujoes.length === e.jogadores.length
    e.revelado = Object.fromEntries(e.jogadores.map((id) => [id, !fujoes.includes(id) ? 'pagou' : todos || id === pego ? 'pego' : 'fugiu']))
  },
  acabou: (e) => !!e.revelado,
  mostra: (e) => ({ qual: 'racha', resta: Math.max(0, e.resta), prontos: Object.keys(e.escolhas), revelado: e.revelado }),
  premios(e, { conta }) {
    const fim = e.revelado ?? {}
    const pagaram = Object.values(fim).filter((x) => x === 'pagou').length
    const pagou = pagaram * 2 >= e.jogadores.length ? conta.maioriaPagou : conta.pagou
    return Object.fromEntries(e.jogadores.map((id) => [id, !pagaram ? conta.todos : fim[id] === 'pagou' ? pagou : fim[id] === 'pego' ? conta.pego : conta.escapou]))
  },
}
