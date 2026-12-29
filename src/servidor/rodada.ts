import type { Aviso } from '../contratos/mensagens.ts'
import type { Gesto } from '../contratos/minigame.ts'
import { minigames, qualMinigame } from '../regras/minigames/index.ts'
import type { Valores } from '../regras/minigames/minigame.ts'

type Minigame = Extract<Aviso, { tipo: 'minigame' }>
const RITMO = 100

/** Conduz um minigame ao vivo: explica, deixa jogar e entrega os prêmios. Quem decide é sempre o servidor. */
export function criaRodada(valores: Valores, avisa: (a: Minigame) => void, aoAcabar: (premios: Record<string, number>) => void) {
  let atual: Minigame | null = null
  let larga = 0
  let relogio: NodeJS.Timeout | undefined
  let gesto: (quem: string, g: Gesto) => void = () => {}

  const para = () => {
    clearTimeout(relogio)
    clearInterval(relogio)
    atual = null
    gesto = () => {}
  }
  const conta = (a: Minigame) => avisa((atual = a))
  return {
    para,
    /** Quem chegou agora precisa saber em que pé está. */
    atual: () => atual && { ...atual, faltam: Math.max(0, larga - Date.now()) },
    gesto: (quem: string, g: Gesto) => gesto(quem, g),
    /** `quem` só é perguntado na largada: dá tempo de alguém voltar. */
    comeca(numero: number, quem: () => string[], telaDividida: boolean, atraso: number) {
      para()
      const qual = qualMinigame(numero, telaDividida)
      const base = { tipo: 'minigame', qual, faltam: atraso, vista: null, premios: null } as const
      larga = Date.now() + atraso
      conta({ ...base, fase: 'explica' })
      relogio = setTimeout(() => {
        const jogadores = quem()
        // sozinho não tem disputa: segue o jogo, sem prêmio
        if (jogadores.length < 2) return para(), aoAcabar({})
        const jogo = minigames[qual]
        const e = jogo.cria(jogadores, Math.random)
        gesto = (id, g) => jogo.gesto(e, id, g)
        let antes = Date.now()
        relogio = setInterval(() => {
          const agora = Date.now()
          jogo.passa(e, (agora - antes) / 1000, Math.random)
          antes = agora
          const vista = jogo.mostra(e)
          if (!jogo.acabou(e)) return conta({ ...base, faltam: 0, fase: 'joga', vista })
          const premios = jogo.premios(e, valores, Math.random)
          conta({ ...base, faltam: 0, fase: 'acabou', vista, premios })
          para()
          aoAcabar(premios)
        }, RITMO)
      }, atraso)
    },
  }
}
