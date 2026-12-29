import type { Visao } from '../../../contratos/partida.ts'
import { comCor, el } from '../../nucleo/elementos.ts'
import { AREA, CHAO, lugarDe } from '../ilha.ts'

/** A ilha com a turma em pontos. É o botão de ver o mapa todo. */
export function criaMinimapa(cor: (id: string) => string, aoAlternar: (tudo: boolean) => void) {
  const pontos = el('span', { className: 'pontos' })
  const raiz = el(
    'button',
    {
      className: 'minimapa',
      ariaLabel: 'Ver o mapa todo',
      ariaPressed: 'false',
      onclick() {
        raiz.ariaPressed = String(raiz.ariaPressed !== 'true')
        aoAlternar(raiz.ariaPressed === 'true')
      },
    },
    el('span', { className: 'folha' }, ...CHAO.map((src) => el('img', { src, alt: '' })), pontos),
    el('kbd', { textContent: 'M' }),
  )
  return {
    raiz,
    atualiza(p: Visao) {
      pontos.replaceChildren(
        ...p.jogadores.map((j) => {
          const { x, y } = lugarDe(j)
          const ponto = comCor(el('i'), cor(j.id))
          ponto.dataset.vez = String(j.id === p.vez)
          ponto.style.left = `${((x - AREA.x) / AREA.w) * 100}%`
          ponto.style.top = `${((y - AREA.y) / AREA.h) * 100}%`
          return ponto
        }),
      )
    },
    fecha() {
      if (raiz.ariaPressed === 'true') raiz.click()
    },
  }
}
