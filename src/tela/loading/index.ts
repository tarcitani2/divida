import { preferencia } from '../nucleo/preferencias.ts'
import { calmo } from '../nucleo/ritmo.ts'
import { som } from '../som/index.ts'
import { vinhetas } from './abertura/index.ts'
import { cenas } from './cenas/index.ts'
import { interativas } from './interativas/index.ts'
import { criaMotor } from './motor.ts'
import type { Cena } from './quadro.ts'

/** O loading de mentira e a abertura, no mesmo quadro preto por cima de tudo. */
export function criaLoading(tela: HTMLCanvasElement, aoBater: () => void) {
  const motor = criaMotor(tela)
  let ultima: Cena | undefined
  let apertou = false
  let agora: ReturnType<typeof motor.toca> | undefined

  const sorteia = (lista: Cena[], semente: number) => {
    const novas = lista.filter((c) => c !== ultima)
    return (ultima = novas[semente % novas.length]!)
  }
  const mostra = async (pedido: Parameters<typeof motor.toca>[0]) => {
    tela.hidden = false
    agora = motor.toca(pedido)
    await agora.pronta
    tela.hidden = true
    agora = undefined
  }
  return {
    get tocando() {
      return !!agora
    },
    /** Uma piada completa. No online, a mesma semente dá a mesma cena para todos. */
    async espera(semente = Math.floor(Math.random() * 1000)) {
      const modo = preferencia('loading')
      if (modo === 'nunca' || calmo) return
      const interativo = modo === 'apertar' || (modo === 'alternar' && !apertou)
      apertou = interativo
      som.musica('loading')
      const cena = sorteia(interativo ? [...interativas, ...cenas] : cenas, semente)
      await mostra({
        cena,
        interativo,
        aoBater(n) {
          som.toca('tecla', { peso: Math.min(1, n / 60) })
          aoBater()
        },
      })
    },
    /** Alguém de outra tela apertou. */
    embala: (v: number) => agora?.embala(v),
    async abertura() {
      for (const cena of vinhetas) await mostra({ cena, limpa: true })
    },
  }
}
