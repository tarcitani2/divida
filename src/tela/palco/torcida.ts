import { el } from '../nucleo/elementos.ts'

/** Zoar, Ajudar e Pular, com o placar dos toques. */
export function criaTorcida(aoGritar: (qual: 'zoar' | 'ajudar') => void, aoPular: () => void) {
  const placar = el('div', { className: 'medidor', hidden: true }, el('span'), el('i'), el('span'))
  const [zoeira, barra, ajuda] = placar.children as unknown as HTMLElement[]
  const grita = (qual: 'zoar' | 'ajudar', texto: string, tecla: string) => el('button', { className: `grita ${qual}`, hidden: true, onclick: () => aoGritar(qual) }, texto, el('kbd', { textContent: tecla }))
  const zoar = grita('zoar', 'Zoar', 'Z')
  const ajudar = grita('ajudar', 'Ajudar', 'X')
  const pular = el('button', { className: 'pular', hidden: true, onclick: aoPular }, 'Pular ', el('kbd', { textContent: 'S' }))
  return {
    raiz: el('div', { className: 'torcida' }, placar, zoar, ajudar, pular),
    teclas: { z: zoar, x: ajudar, s: pular },
    mostra(podeGritar: boolean, podePular: boolean) {
      zoar.hidden = ajudar.hidden = !podeGritar
      placar.hidden = !podeGritar
      pular.hidden = !podePular
    },
    conta(z: number, a: number) {
      zoeira!.textContent = `zoeira ${z}`
      ajuda!.textContent = `${a} ajuda`
      barra!.style.setProperty('--parte', `${z + a ? (100 * z) / (z + a) : 50}%`)
    },
    /** Depois da virada não adianta mais apertar. */
    recolhe() {
      zoar.hidden = ajudar.hidden = placar.hidden = true
    },
    esconde() {
      for (const e of [zoar, ajudar, pular, placar]) e.hidden = true
    },
  }
}
