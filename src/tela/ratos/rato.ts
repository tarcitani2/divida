import { mola } from '../nucleo/mola.ts'
import { circulo, dobra, limita, poligono, tubo, type Ponto } from './forma.ts'
import { poses, type Ajuste, type Alvo, type PoseDoRato } from './poses.ts'

/** Os três do circo: fortão, trapezista e palhaço. */
const TIPOS = [
  { quadril: 11.6, peito: 10.8, cabeca: 9, focinho: 25, braco: 2.5, orelha: [6.8, 8.2], nariz: 2.9, pelo: '#8f8aa8', roupa: '#d5303a' },
  { quadril: 8.6, peito: 6.4, cabeca: 7.6, focinho: 27, braco: 1.7, orelha: [5.4, 8.6], nariz: 2.4, pelo: '#a59bb8', roupa: '#ea8fc0' },
  { quadril: 11, peito: 8, cabeca: 8.6, focinho: 25, braco: 2, orelha: [6.2, 7.6], nariz: 4.6, pelo: '#7f7c98', roupa: '#f2ae2e' },
] as const
export type TipoDeRato = 0 | 1 | 2
const TINTA = '#160f30'

// pés e mãos obedecem na hora; cabeça e orelhas chegam depois e passam do ponto
const MOLAS: Partial<Record<keyof Alvo, [number, number]>> = {
  hx: [30, 0.55], hy: [30, 0.55], cx: [25, 0.48], cy: [25, 0.48], nx: [20, 0.4], ny: [20, 0.4], a: [18, 0.36], b: [34, 0.6], e: [13, 0.26], sq: [25, 0.28], rot: [24, 0.5], q: [12, 0.4], w: [14, 0.6],
}
const DURA: [number, number] = [42, 0.7]

interface Caminhos {
  corpo: Path2D
  roupa: Path2D
  dentes: Path2D
  olho: Ponto
  nariz: Ponto
}

/** Um rato de borracha. Sem `silhueta`, sai colorido; com ela, numa cor só, para o loading. */
export function criaRato(tipo: TipoDeRato) {
  const T = TIPOS[tipo]
  const molas = new Map<keyof Alvo, ReturnType<typeof mola>>()
  let pose: PoseDoRato = 'parado'
  let desde = 0
  let onde: Ponto | undefined
  const vel = { x: 0, y: 0 }
  let anguloAntes = 0

  function anima(x: number, y: number, escala: number, nova: PoseDoRato, t: number, dt: number, lado: number, ajuste: Ajuste) {
    if (nova !== pose) [pose, desde] = [nova, t]
    // salto grande é troca de lugar, não velocidade
    const salto = !onde || dt <= 0 || Math.hypot(x - onde[0], y - onde[1]) > 130
    const f = 1 - Math.exp(-dt * 22)
    const caindo = vel.y
    vel.x += ((salto ? 0 : ((x - onde![0]) / dt / escala) * lado) - vel.x) * f
    vel.y += ((salto ? 0 : (y - onde![1]) / dt / escala) - vel.y) * f
    onde = [x, y]
    const alvo = poses[pose](t, Math.max(0, t - desde), ajuste)
    alvo.cx -= limita(vel.x * 0.013, -5, 5)
    alvo.nx -= limita(vel.x * 0.024, -9, 9)
    alvo.cy -= limita(vel.y * 0.008, -4, 4)
    alvo.ny -= limita(vel.y * 0.016, -8, 8)
    alvo.e -= limita(vel.x * 0.0035 + vel.y * 0.003, -1.1, 1.1)
    const p = {} as Alvo
    for (const k of Object.keys(alvo) as (keyof Alvo)[]) {
      let m = molas.get(k)
      if (!m) molas.set(k, (m = mola(...(MOLAS[k] ?? DURA), alvo[k])))
      // queda interrompida amassa
      if (k === 'sq' && caindo > 60 && vel.y < caindo) m.empurra(-Math.min(9, (caindo - vel.y) * 0.02))
      p[k] = m.vai(alvo[k], dt)
    }
    return p
  }

  function figura(p: Alvo, folga: number, t: number, { gordo = 0, marreta }: Ajuste): Caminhos {
    const incha = T.quadril * gordo * 4
    const corpo = new Path2D()
    const roupa = new Path2D()
    const dentes = new Path2D()
    const H: Ponto = [p.hx, p.hy - incha]
    const C: Ponto = [p.cx, p.cy - incha * 1.45]
    const D: Ponto = [p.nx, p.ny - incha * 1.72]
    // rabo: onda que corre até a ponta e é arrastada pela velocidade
    const rabo = Array.from({ length: 10 }, (_, j): Ponto => {
      const k = j / 9
      const a = k ** 1.5
      return [H[0] - T.quadril * 0.72 - k * 31 - limita(vel.x * 0.07, -22, 22) * a, H[1] + T.quadril * 0.35 - k * p.q * 22 + Math.sin(t * 7 - k * 5.4 + tipo) * p.w * a * 9 - limita(vel.y * 0.06, -20, 20) * a + k * k * 5]
    })
    tubo(corpo, rabo, rabo.map((_, j) => 2.5 - (j / 9) * 1.5), folga, 2)
    for (const [x, y, r] of [[p.f1x, p.f1y, p.f1r], [p.f2x, p.f2y, p.f2r]] as const) {
      const q: Ponto = [H[0] + (x - H[0]) * 0.32, H[1] + T.quadril * 0.45]
      tubo(corpo, [q, dobra(q, [x - 1, y - 2.4], -1, 17), [x - 1, y - 2.4]], [4.2, 2.6, 2], folga, 4)
      tubo(corpo, [[x - 2.6 * Math.cos(r), y - 1.9 - 2.6 * Math.sin(r)], [x + 7.4 * Math.cos(r), y - 1.7 + 7.4 * Math.sin(r)]], [2.1, 1.7], folga, 2)
    }
    // tronco inteiro numa coluna só: quadril, peito e cabeça
    tubo(corpo, [H, C, D], [T.quadril + incha, T.peito + incha * 0.12, T.cabeca], folga, 7)
    const [ca, sa] = [Math.cos(p.a), Math.sin(p.a)]
    const naCara = (l: number, h: number): Ponto => [D[0] + ca * l - sa * h, D[1] + sa * l + ca * h]
    const mole = limita((anguloAntes - p.a) * 20 - vel.y * 0.012, -6, 6)
    tubo(corpo, [naCara(0, 0), naCara(T.focinho * 0.52, -0.6 + mole * 0.3), naCara(T.focinho, 1.5 + mole)], [T.cabeca * 0.96, 5, 2.3], folga, 6)
    const nariz = naCara(T.focinho + 0.8, 0.6 + mole)
    circulo(corpo, nariz, T.nariz + folga)
    // queixo e dentões
    const boca = limita(p.b, 0, 1.3)
    const jq = p.a + 0.12 + boca * 0.75
    const lq = T.focinho * (0.62 + boca * 0.06)
    const queixo: Ponto = [D[0] + Math.cos(jq) * lq - sa * 3, D[1] + Math.sin(jq) * lq + ca * 3]
    tubo(corpo, [naCara(1, 3), [(D[0] + queixo[0]) / 2 - sa * 2, (D[1] + queixo[1]) / 2 + ca * 3], queixo], [T.cabeca * 0.62, 3.2, 1.6], folga, 4)
    for (const l of [T.focinho - 4.5, T.focinho - 8])
      poligono(dentes, [naCara(l - 1.5 - folga * 0.5, 2), naCara(l + 1.5 + folga * 0.5, 2), naCara(l + 1.1 + folga * 0.5, 6.4 + folga * 0.6 + mole * 0.6), naCara(l - 1.1 - folga * 0.5, 6.4 + folga * 0.6 + mole * 0.6)])
    if (!folga) for (const h of [-0.5, 0.55]) tubo(corpo, [naCara(T.focinho - 3, 1), naCara(T.focinho - 9, 5 + h * 9), naCara(T.focinho - 14, 4 + h * 16 + mole)], [0.5, 0.45, 0.3], 0, 4)
    // orelhas balançam atrasadas
    for (const [ox, ang, z] of [[-5.2, -0.5, 1], [1.2, 0.05, 0.92]] as const) {
      const a = p.a * 0.6 + p.e * (ox < 0 ? 1 : 0.8) + ang - Math.PI / 2
      const b = naCara(ox, -T.cabeca * 0.62)
      const l = T.orelha[1] * z
      tubo(corpo, [b, [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l], [b[0] + Math.cos(a + p.e * 0.25) * l * 1.75, b[1] + Math.sin(a + p.e * 0.25) * l * 1.75]], [2.8, T.orelha[0] * z * 0.86, T.orelha[0] * z * 0.5], folga, 5)
    }
    // braços de borracha: esticam o quanto precisar
    ;([[p.m1x, p.m1y], [p.m2x, p.m2y]] as Ponto[]).forEach((alvo, j) => {
      const z = j ? -1 : 1
      // barrigão: as mãos ficam abanando do lado
      const w0 = Math.min(1, incha / 12)
      const m: Ponto = [alvo[0] + (z * (T.quadril + incha + 7) - alvo[0]) * w0, alvo[1] + (H[1] - (T.quadril + incha) * 0.5 + z * Math.sin(t * 19) * 4 - alvo[1]) * w0]
      const q: Ponto = [C[0] + z * (T.peito * 0.42 + (incha > 3 ? incha * 0.4 : 0)), C[1] + 1 + (incha > 3 ? incha * 0.3 : 0)]
      const d = dobra(q, m, m[1] < q[1] ? -z : z, 19)
      const w = T.braco * limita(17 / (Math.hypot(m[0] - q[0], m[1] - q[1]) || 1), 0.72, 1.15)
      tubo(corpo, [q, d, m], [w * 1.35, w, w * 0.85], folga, 5)
      const a = Math.atan2(m[1] - d[1], m[0] - d[0])
      circulo(corpo, m, 2.5 + folga)
      for (const f of [-0.75, 0, 0.75]) tubo(corpo, [m, [m[0] + Math.cos(a + f) * 4.8, m[1] + Math.sin(a + f) * 4.8]], [1.2, 0.95], folga, 1)
      if (marreta && !j) {
        const b = Math.atan2(m[1] - C[1], m[0] - C[0])
        const em = (l: number, h: number): Ponto => [m[0] + Math.cos(b) * l - Math.sin(b) * h, m[1] + Math.sin(b) * l + Math.cos(b) * h]
        poligono(corpo, [em(-6, -1.4 - folga), em(18, -1.4 - folga), em(18, 1.4 + folga), em(-6, 1.4 + folga)])
        poligono(corpo, [em(15 - folga, -9 - folga), em(25 + folga, -9 - folga), em(25 + folga, 9 + folga), em(15 - folga, 9 + folga)])
      }
    })
    veste(roupa, p, folga, t, H, C, naCara)
    return { corpo, roupa, dentes, olho: naCara(4, -3.4), nariz }
  }

  /** Listras do fortão, tutu e laço da trapezista, gorro do palhaço. */
  function veste(roupa: Path2D, p: Alvo, folga: number, t: number, H: Ponto, C: Ponto, naCara: (l: number, h: number) => Ponto) {
    if (tipo === 0) {
      const meio = (k: number): Ponto => [H[0] + (C[0] - H[0]) * k, H[1] + (C[1] - H[1]) * k]
      for (const k of [0.05, 0.5, 0.95]) tubo(roupa, [[meio(k)[0] - T.peito * 0.92, meio(k)[1]], [meio(k)[0], meio(k)[1] + 1.4], [meio(k)[0] + T.peito * 0.92, meio(k)[1]]], [1.5, 1.7, 1.5], folga * 0.3, 4)
    } else if (tipo === 1) {
      const b = naCara(-1, -T.cabeca * 0.95)
      for (const z of [-1, 1]) poligono(roupa, [[b[0], b[1] + 1], [b[0] + z * (8 + folga), b[1] - 6 - folga * 0.7 + p.e * z * 3], [b[0] + z * (8.6 + folga), b[1] + 2.4 + folga * 0.6 + p.e * z * 3]])
      // o tutu abre com a queda e com o giro
      const m: Ponto = [H[0] * 0.7 + C[0] * 0.3, H[1] * 0.7 + C[1] * 0.3]
      const [aba, cai] = [13 + limita(vel.y * 0.03, -3, 7), 7 - limita(vel.y * 0.035, -4, 9)]
      poligono(roupa, [[m[0] - 5 - folga, m[1] - 4 - folga * 0.5], [m[0] + 5 + folga, m[1] - 4 - folga * 0.5], ...Array.from({ length: 9 }, (_, j): Ponto => [m[0] + (aba + folga) * (1 - j / 4) - limita(vel.x * 0.02, -5, 5), m[1] + cai + (j % 2 ? 4.4 : 0) + folga + Math.sin(t * 9 + j) * 0.8])])
    } else {
      const a = p.a * 0.6 + p.e * 0.55 - Math.PI / 2 - 0.12
      const b = naCara(-1, -T.cabeca * 0.8)
      const q: Ponto = [b[0] + Math.cos(a) * 17, b[1] + Math.sin(a) * 17]
      const [nx, ny] = [-Math.sin(a), Math.cos(a)]
      const o = p.e * 5
      poligono(roupa, [[b[0] - nx * (6.4 + folga), b[1] - ny * (6.4 + folga)], [q[0] + nx * o - nx * folga * 0.6, q[1] + ny * o - ny * folga * 0.6 - folga * 0.6], [q[0] + nx * o + nx * folga * 0.6, q[1] + ny * o + ny * folga * 0.6 - folga * 0.6], [b[0] + nx * (6.4 + folga), b[1] + ny * (6.4 + folga)]])
      circulo(roupa, [q[0] + nx * o, q[1] + ny * o], 3.3 + folga)
    }
  }

  return {
    /** `mundo` é onde ele está de verdade, se quem chama girou ou moveu o papel: a velocidade sai daí.
     *  `silhueta` = [cor, cor do vão entre figuras]. `t` em segundos; `dt` desde o último quadro. */
    desenha(g: CanvasRenderingContext2D, x: number, y: number, escala: number, qual: PoseDoRato, t: number, dt: number, { lado = 1, silhueta, ajuste = {}, mundo = [x, y] }: { lado?: 1 | -1; silhueta?: [string, string]; ajuste?: Ajuste; mundo?: Ponto } = {}) {
      const p = anima(...mundo, escala, qual, t, dt, lado, ajuste)
      const noAr = qual === 'voa' || qual === 'pula'
      g.save()
      g.translate(x, y)
      g.scale(escala * lado, escala)
      g.translate(0, -14)
      g.rotate(p.rot)
      g.translate(0, 14)
      // o que achata alarga; velocidade estica na direção do movimento
      const sy = limita(p.sq, 0.13, 1.9)
      const v = Math.hypot(vel.x, vel.y)
      const estica = 1 + Math.min(noAr ? 0.55 : 0.16, v * (noAr ? 0.0011 : 0.0005))
      const a = Math.atan2(vel.y, vel.x)
      if (noAr) g.translate(0, -25)
      g.rotate(a)
      g.scale(estica, 1 / Math.sqrt(estica))
      g.rotate(-a)
      g.scale(sy ** -0.52, sy)
      if (noAr) g.translate(0, 25)
      const [borda, cheia] = [figura(p, silhueta ? 2.2 : 1.7, t, ajuste), figura(p, 0, t, ajuste)]
      anguloAntes = p.a
      const pinta = (cor: string, ...lista: Path2D[]) => {
        g.fillStyle = cor
        for (const c of lista) g.fill(c)
      }
      if (silhueta) {
        pinta(silhueta[1], borda.corpo, borda.dentes, borda.roupa)
        pinta(silhueta[0], cheia.corpo, cheia.dentes, cheia.roupa)
      } else {
        pinta(TINTA, borda.corpo, borda.dentes)
        pinta(T.pelo, cheia.corpo)
        pinta('#fff6e6', cheia.dentes)
        if (tipo) pinta(TINTA, borda.roupa)
        pinta(T.roupa, cheia.roupa)
        const bola = (centro: Ponto, r: number, cor: string) => {
          const c = new Path2D()
          circulo(c, centro, r)
          pinta(cor, c)
        }
        bola(cheia.nariz, T.nariz, tipo === 2 ? '#e2434b' : '#3a2a4a')
        bola(cheia.olho, 3, TINTA)
        bola(cheia.olho, 2.3, '#fffaf0')
        bola([cheia.olho[0] + 0.8, cheia.olho[1]], 1.1, TINTA)
      }
      g.restore()
      if (qual === 'tonto' || qual === 'amassa') estrelas(g, x, y - (qual === 'tonto' ? 62 : 30) * escala, escala, t, silhueta?.[0] ?? '#ffc23c')
    },
  }
}

function estrelas(g: CanvasRenderingContext2D, x: number, y: number, escala: number, t: number, cor: string) {
  g.save()
  g.translate(x, y)
  g.scale(escala, escala)
  g.fillStyle = cor
  for (let n = 0; n < 4; n++) {
    const b = t * 5 + n * 1.57
    const z = 4.4 + Math.sin(b)
    g.beginPath()
    for (let q = 0; q < 8; q++) {
      const r = q % 2 ? z * 0.38 : z
      const w = q * 0.785 + t * 3
      g.lineTo(Math.cos(b) * 17 + Math.cos(w) * r, Math.sin(b) * 4.5 + Math.sin(w) * r)
    }
    g.fill()
  }
  g.restore()
}
