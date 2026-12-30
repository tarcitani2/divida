import type { VistaBatata } from '../../contratos/minigame.ts'
import { porLugar, type Acaso, type Minigame } from './minigame.ts'

interface Estado {
  vivos: string[]
  /** quem já estourou, em ordem */
  fora: string[]
  dono: string
  segura: number
  pavio: number
  /** pausa para rir de quem estourou */
  pausa: number
  travado: Record<string, number>
  faltam: number
}
/** Segurar um pouco dá tempo de todas as telas verem a bomba chegar. */
const SEGURA = 0.35
const TRAVA = 1.2
const PAUSA = 1.3
const acende = (acaso: Acaso) => 3 + acaso() * 3

/** Batata quente: passe para o vizinho antes de estourar. Apertar antes da hora trava a mão. */
export const batata: Minigame<Estado, VistaBatata> = {
  id: 'batata',
  segredo: false,
  cria: (jogadores, acaso) => ({
    vivos: [...jogadores],
    fora: [],
    dono: jogadores[Math.floor(acaso() * jogadores.length)]!,
    segura: 0,
    pavio: acende(acaso),
    pausa: 0,
    travado: {},
    faltam: Math.min(3, jogadores.length - 1),
  }),
  gesto(e, quem, gesto) {
    if (gesto !== 'aperta' || e.pausa > 0 || !e.vivos.includes(quem)) return
    if (e.dono !== quem) return void (e.travado[quem] ??= TRAVA)
    if (e.segura < SEGURA || e.travado[quem]) return
    e.dono = e.vivos[(e.vivos.indexOf(quem) + 1) % e.vivos.length]!
    e.segura = 0
  },
  passa(e, s, acaso) {
    if (!e.faltam) return void (e.pausa = Math.max(0, e.pausa - s))
    for (const id of Object.keys(e.travado)) if ((e.travado[id]! -= s) <= 0) delete e.travado[id]
    if (e.pausa > 0) return void (e.pausa -= s)
    e.segura += s
    e.pavio -= s
    if (e.pavio > 0) return
    const i = e.vivos.indexOf(e.dono)
    e.vivos.splice(i, 1)
    e.fora.push(e.dono)
    e.faltam--
    e.dono = e.vivos[i % e.vivos.length]!
    e.segura = 0
    e.pavio = acende(acaso)
    e.pausa = PAUSA
  },
  acabou: (e) => !e.faltam && e.pausa <= 0,
  mostra: (e) => ({ qual: 'batata', dono: e.faltam && e.pausa <= 0 ? e.dono : null, fora: e.fora, travados: Object.keys(e.travado) }),
  premios: (e, valores) => porLugar([e.vivos, ...e.fora.toReversed().map((id) => [id])], valores),
}
