import type { VistaOnibus } from '../../contratos/minigame.ts'
import { porLugar, type Minigame } from './minigame.ts'

interface Corredor {
  id: string
  pos: number
  folego: number
  corre: boolean
  /** segundos que ainda fica no chão */
  chao: number
  /** quando subiu no ônibus */
  chegou: number | null
}
interface Estado {
  corredores: Corredor[]
  t: number
}
const PARTE = 16
/** Correndo sem parar e sem cair, chega em 9 segundos. */
const PASSO = 1 / 9
const ANDANDO = 0.4

/** Pega o ônibus: segure para correr, solte para respirar. Fôlego cheio é tombo. */
export const onibus: Minigame<Estado, VistaOnibus> = {
  id: 'onibus',
  segredo: false,
  cria: (jogadores) => ({ t: 0, corredores: jogadores.map((id) => ({ id, pos: 0, folego: 0, corre: false, chao: 0, chegou: null })) }),
  gesto(e, quem, gesto) {
    const c = e.corredores.find((x) => x.id === quem)
    if (c && (gesto === 'aperta' || gesto === 'solta')) c.corre = gesto === 'aperta'
  },
  passa(e, s, acaso) {
    if (this.acabou(e)) return
    e.t += s
    for (const c of e.corredores) {
      const buraco = 0.7 + acaso() * 0.6 // o chão nunca é igual para dois
      if (c.chegou !== null) continue
      if (c.chao > 0) {
        c.chao -= s
        continue
      }
      c.pos += s * PASSO * (c.corre ? 0.85 + buraco * 0.15 : ANDANDO)
      c.folego = Math.max(0, c.folego + s * (c.corre ? 0.4 * buraco : -0.9))
      if (c.folego >= 1) Object.assign(c, { folego: 0.3, chao: 1.3 })
      if (c.pos >= 1) Object.assign(c, { pos: 1, chegou: e.t })
    }
  },
  acabou: (e) => e.t >= PARTE || e.corredores.every((c) => c.chegou !== null),
  mostra: (e) => ({
    qual: 'onibus',
    resta: Math.max(0, PARTE - e.t),
    corredores: e.corredores.map((c) => ({ id: c.id, pos: c.pos, folego: Math.min(1, c.folego), corre: c.corre, caido: c.chao > 0, chegou: c.chegou !== null })),
  }),
  premios(e, valores) {
    const nota = (c: Corredor) => (c.chegou === null ? c.pos : 2 - c.chegou / PARTE)
    const notas = [...new Set(e.corredores.map(nota))].sort((a, b) => b - a)
    return porLugar(notas.map((n) => e.corredores.filter((c) => nota(c) === n).map((c) => c.id)), valores)
  },
}
