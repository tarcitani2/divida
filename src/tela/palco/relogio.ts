/** O tempo da cena. Sem o final do servidor, segura a respiração antes da virada por `paciencia` segundos e segue. */
export function criaRelogio(comeco: number, virada: number, paciencia: number) {
  let t = comeco
  let esperou = 0
  return {
    t: () => t,
    pula: (para: number) => void (t = para),
    avanca(segundos: number, decidiu: boolean) {
      const antes = t
      t += segundos
      let desistiu = false
      if (t >= virada && antes < virada && !decidiu) {
        esperou += segundos
        desistiu = esperou >= paciencia
        // a espera conta à parte: o relógio parado não pode ser quem mede a paciência
        t = desistiu ? virada + 0.001 : virada - 0.001
      }
      return { t, antes, desistiu }
    },
  }
}
