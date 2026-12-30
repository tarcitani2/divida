import { TEMPOS } from '../../../contratos/tempos.ts'
import { el } from '../../nucleo/elementos.ts'
import { calmo, espera } from '../../nucleo/ritmo.ts'
import { som } from '../../som/index.ts'
import { criaRatoDaRoleta } from './rato-da-roleta.ts'

const CORES = ['#f2ae2e', '#e2434b', '#20b39b', '#9a62e0', '#ee8a35', '#3f78b8']
const FATIA = 360 / CORES.length
const svg = (tag: string, atributos: Record<string, string | number>, ...filhos: Node[]) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, String(v))
  e.append(...filhos)
  return e
}

function desenhaRoda() {
  const fatias = CORES.map((cor, i) => {
    const ponta = (graus: number, r: number) => `${Math.sin((graus * Math.PI) / 180) * r} ${-Math.cos((graus * Math.PI) / 180) * r}`
    const numero = svg('text', { y: -56, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'numero', transform: `rotate(${(i + 0.5) * FATIA})` })
    numero.textContent = String(i + 1)
    return svg(
      'g',
      {},
      svg('path', { d: `M0 0L${ponta(i * FATIA, 94)}A94 94 0 0 1 ${ponta((i + 1) * FATIA, 94)}Z`, fill: cor, class: 'fatia' }),
      svg('path', { d: `M0 0L${ponta((i + 0.72) * FATIA, 94)}A94 94 0 0 1 ${ponta((i + 1) * FATIA, 94)}Z`, class: 'sombra' }),
      numero,
    )
  })
  const pinos = Array.from({ length: 12 }, (_, i) => svg('circle', { cx: Math.sin((i * Math.PI) / 6) * 98, cy: Math.cos((i * Math.PI) / 6) * 98, r: 2.6, class: 'pino' }))
  return svg('g', { class: 'roda' }, svg('circle', { r: 101, class: 'aro' }), ...fatias, ...pinos)
}

/** Os pinos batendo no ponteiro, cada vez mais devagar. */
async function estala(ms: number) {
  const BATIDAS = 22
  let antes = 0
  for (let i = 1; i <= BATIDAS; i++) {
    const agora = ms * (i / BATIDAS) ** 2.2
    await espera(agora - antes)
    antes = agora
    som.toca('roleta-pino', { peso: 1 - i / BATIDAS })
  }
}

/** É o próprio botão de jogar. Os valores são de 1 a 6, como em `conteudo/economia.json`. */
export function criaRoleta(aoGirar: () => void) {
  const roda = desenhaRoda()
  const miolo = svg('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'miolo' })
  const desenho = svg(
    'svg',
    { viewBox: '-125 -135 250 250', 'aria-hidden': 'true' },
    svg('path', { d: 'M-20 10L-52 112H52L20 10Z', class: 'pe' }),
    roda,
    svg('circle', { r: 28, class: 'centro' }),
    miolo,
    svg('path', { d: 'M-13 -127H13L0 -90Z', class: 'ponteiro' }),
  )
  const raiz = el('button', { className: 'roleta', ariaLabel: 'Girar a roleta', onclick: aoGirar })
  const rato = criaRatoDaRoleta()
  raiz.append(rato.raiz, desenho)
  let angulo = 0
  return {
    raiz,
    desmonta: rato.desmonta,
    libera(sim: boolean) {
      rato.espera(sim)
      raiz.disabled = !sim
      raiz.dataset.some = String(!sim)
      miolo.textContent = sim ? 'Girar' : ''
    },
    async gira(valor: number) {
      raiz.dataset.some = 'false'
      miolo.textContent = '?'
      rato.tranco()
      const alvo = -(valor - 0.5) * FATIA
      const de = angulo
      angulo = alvo - Math.ceil((alvo - de) / 360 + 4) * -360
      if (angulo < de) angulo += 360 * Math.ceil((de - angulo) / 360)
      const quadros = [{ transform: `rotate(${de}deg)` }, { transform: `rotate(${angulo}deg)` }]
      if (calmo) roda.animate(quadros, { duration: 1, fill: 'forwards' })
      else {
        roda.animate(quadros, { duration: TEMPOS.giro * 0.85, easing: 'cubic-bezier(.15,.6,.15,1)', fill: 'forwards' })
        await estala(TEMPOS.giro * 0.85)
        som.toca('roleta-para')
      }
      miolo.textContent = String(valor)
      if (!calmo) await espera(TEMPOS.giro * 0.15)
    },
  }
}
