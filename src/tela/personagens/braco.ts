import type { Graphics } from 'pixi.js'
import type { Corpo } from '../../contratos/turma.ts'
import type { Mao } from './poses/pose.ts'

const [LILAS, TINTA] = ['#cdbff0', '#160f30']
const [BRACO, ANTEBRACO, PULSO] = [16.5, 14, 5.7]

type Ponto = [number, number]
const partes = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const escurece = (c: string, k: number) => `#${partes(c).map((v, i) => Math.round(v + ([58, 31, 69][i]! - v) * k).toString(16).padStart(2, '0')).join('')}`
const entre = (a: Ponto, b: Ponto, k: number): Ponto => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const junto = (p: Ponto[], d: number) => p.map(([x, y]): Ponto => [x - d, y - d])

const risca = (g: Graphics, p: Ponto[], width: number, color: string, cap: 'round' | 'butt' = 'round') => {
  g.moveTo(...p[0]!)
  for (const q of p.slice(1)) g.lineTo(...q)
  g.stroke({ width, color, cap, join: 'round' })
}

/** Os dedos de cada mão, no plano dela: para baixo é a continuação do braço. */
const DEDOS: Record<Mao, [Ponto, Ponto, number][]> = {
  aberta: [...[-0.42, -0.13, 0.15, 0.44].map((a, i): [Ponto, Ponto, number] => [[Math.sin(a) * 2.4, 2.6], [Math.sin(a) * [7.4, 8.6, 8.4, 7][i]!, 1.4 + Math.cos(a) * [7.4, 8.6, 8.4, 7][i]!], 2.1]), [[-2, 1.2], [-5.6, 3.4], 2.2]],
  aponta: [[[1.2, 2], [1.6, 10.2], 2.4]],
  punho: [],
}

function mao(g: Graphics, [x, y]: Ponto, angulo: number, tipo: Mao, pele: string, lado: number, borda: boolean) {
  const [c, s] = [Math.cos(-angulo), Math.sin(-angulo)]
  const em = ([a, b]: Ponto): Ponto => [x + (a * lado * c - b * s) * 1.22, y + (a * lado * s + b * c) * 1.22]
  const palma = em([0, 2])
  if (borda) {
    for (const [a, b, w] of DEDOS[tipo]) risca(g, [em(a), em(b)], (w + 3.6) * 1.22, LILAS)
    g.circle(...palma, 6.3).fill(LILAS)
    return
  }
  for (const [a, b, w] of DEDOS[tipo]) risca(g, [em(a), em(b)], (w + 1.9) * 1.22, TINTA)
  g.circle(...palma, 4.5).fill(pele).stroke({ width: 1.3, color: TINTA })
  for (const [a, b, w] of DEDOS[tipo]) risca(g, [em(a), em(b)], w * 1.22, pele)
  // vincos dos dedos fechados
  if (tipo !== 'aberta') for (const k of tipo === 'punho' ? [-1.7, 0, 1.7] : [-1.6, 0]) risca(g, [em([k, 3.4]), em([k + 0.1, 5.3])], 0.9, escurece(pele, 0.28))
}

/** Desenha um braço a partir dos ângulos e devolve onde ficou a mão. `borda` é só o fio lilás, que vai atrás de tudo. */
export function desenhaBraco(g: Graphics, corpo: Corpo, lado: 0 | 1, bra: number, cot: number, tipo: Mao, borda: boolean): Ponto {
  const s = lado ? 1 : -1
  const ombro: Ponto = corpo.ombros[lado]
  const v = bra + cot
  const cotovelo: Ponto = [ombro[0] + s * Math.sin(bra) * BRACO, ombro[1] + Math.cos(bra) * BRACO]
  const pulso: Ponto = [cotovelo[0] + s * Math.sin(v) * ANTEBRACO, cotovelo[1] + Math.cos(v) * ANTEBRACO]
  const { cobre, grossura, manga, pele, barra } = corpo
  const fim = cobre <= 1 ? entre(ombro, cotovelo, cobre) : entre(cotovelo, pulso, Math.min(0.86, cobre - 1))
  const tecido: Ponto[] = cobre <= 1 ? [ombro, fim] : [ombro, cotovelo, fim]
  if (borda) {
    risca(g, [ombro, cotovelo, pulso], PULSO + 4.6, LILAS)
    risca(g, tecido, grossura + 4.6, LILAS)
    mao(g, pulso, s * v, tipo, pele, s, true)
    return pulso
  }
  const chapa = (p: Ponto[], w: number, cor: string, cap: 'round' | 'butt' = 'round') => {
    risca(g, p, w + 2.9, TINTA, cap)
    risca(g, p, w, escurece(cor, 0.28), cap)
    risca(g, junto(p, 0.75), w - 2, cor, cap)
  }
  chapa([ombro, cotovelo, pulso], PULSO, pele)
  mao(g, pulso, s * v, tipo, pele, s, false)
  const antes = tecido.at(-2)!
  const rumo = Math.atan2(fim[1] - antes[1], fim[0] - antes[0])
  const alem = (k: number): Ponto => [fim[0] + Math.cos(rumo) * k, fim[1] + Math.sin(rumo) * k]
  // a manga termina reta, com contorno na boca
  chapa([...tecido.slice(0, -1), alem(-grossura * 0.42)], grossura, manga)
  risca(g, [alem(-grossura * 0.5), alem(1.45)], grossura + 2.9, TINTA, 'butt')
  risca(g, [alem(-grossura * 0.5), fim], grossura, escurece(manga, 0.28), 'butt')
  risca(g, junto([alem(-grossura * 0.5), fim], 0.75), grossura - 2, manga, 'butt')
  if (barra) risca(g, [alem(-2.6), fim], grossura, barra, 'butt')
  return pulso
}
