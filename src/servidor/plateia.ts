import type { Aviso } from '../contratos/mensagens.ts'
import { TEMPOS } from '../contratos/tempos.ts'

type Plateia = Extract<Aviso, { tipo: 'plateia' }>
const POR_SEGUNDO = 12
const RITMO = 100

const ZERO: Plateia = { tipo: 'plateia', zoeira: 0, ajuda: 0, jogador: null, qual: null, final: null, pulou: false }

/** Soma os toques de quem assiste e decide o final da cena. Não conhece dinheiro nem partida. */
export function criaPlateia(avisa: (a: Plateia) => void) {
  let placar: Plateia
  let estado: 'parada' | 'marcada' | 'aberta' = 'parada'
  let abre: NodeJS.Timeout | undefined
  let fecha: NodeJS.Timeout | undefined
  let conta: NodeJS.Timeout | undefined
  let toques = new Map<string, number[]>()

  const queremPular = new Set<string>()
  const encerra = (pulou: boolean) => {
    if (estado === 'parada') return
    estado = 'parada'
    for (const r of [abre, fecha, conta]) clearTimeout(r)
    const { zoeira, ajuda } = placar
    avisa({ ...placar, jogador: null, qual: null, pulou, final: zoeira > ajuda ? 'zoado' : ajuda > zoeira ? 'ajudado' : 'neutro' })
  }
  return {
    estreia: () => queremPular.clear(),
    /** A cerimônia final só pula se todos os conectados quiserem. */
    pulaFinal(pessoa: string, todos: string[]) {
      queremPular.add(pessoa)
      if (todos.every((id) => queremPular.has(id))) avisa({ ...ZERO, final: 'neutro', pulou: true })
    },
    /** Antes da hora: alguém pulou, ou a partida andou. */
    encerra: () => encerra(true),
    /** A cena começa daqui a `atraso` milissegundos: é quando os toques passam a valer. */
    marca(atraso: number) {
      encerra(true)
      placar = ZERO
      toques = new Map()
      conta = undefined
      estado = 'marcada'
      abre = setTimeout(() => (estado = 'aberta'), atraso)
      fecha = setTimeout(() => encerra(false), atraso + TEMPOS.plateia)
    },
    grita(pessoa: string, jogador: string, qual: 'zoar' | 'ajudar') {
      if (estado !== 'aberta') return
      const agora = Date.now()
      const recentes = (toques.get(pessoa) ?? []).filter((t) => agora - t < 1000)
      if (recentes.length >= POR_SEGUNDO) return
      toques.set(pessoa, [...recentes, agora])
      placar = { ...placar, jogador, qual, [qual === 'zoar' ? 'zoeira' : 'ajuda']: placar[qual === 'zoar' ? 'zoeira' : 'ajuda'] + 1 }
      conta ??= setTimeout(() => {
        conta = undefined
        avisa(placar)
      }, RITMO)
    },
  }
}
