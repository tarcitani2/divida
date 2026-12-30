import { preferencia } from './preferencias.ts'

const LETRA = { normal: 1, grande: 1.18, maior: 1.36 }
const FORMATO = { livre: null, '16:9': 16 / 9, '21:9': 21 / 9 }

/** Letra e formato escolhidos. Tudo na tela se mede por --jw e --jh, a janela do jogo, e não pela janela do navegador. */
export function formata() {
  const f = FORMATO[preferencia('formato')]
  const [W, H] = [innerWidth, innerHeight]
  const w = f ? Math.min(W, H * f) : W
  const h = f ? w / f : H
  const { style } = document.documentElement
  style.setProperty('--jw', `${w}px`)
  style.setProperty('--jh', `${h}px`)
  style.setProperty('--letra', String(LETRA[preferencia('letra')]))
  document.documentElement.toggleAttribute('data-largo', w / h > 2.05)
  document.documentElement.toggleAttribute('data-em-pe', w < h)
}
addEventListener('resize', formata)
