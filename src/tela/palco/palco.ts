import { Container, Graphics, Sprite, Text, type Application, type Texture } from 'pixi.js'
import type { Cena } from '../../contratos/conteudo.ts'
import type { Cara } from '../../contratos/turma.ts'
import { TEMPOS } from '../../contratos/tempos.ts'
import { calmo } from '../nucleo/ritmo.ts'
import { criaBoneco } from '../personagens/boneco.ts'
import { reacao, timbre } from '../personagens/jeitos.ts'
import type { NomeDaPose } from '../personagens/poses/index.ts'
import { som } from '../som/index.ts'
import type { Humor } from './assento.ts'
import { criaBaloes } from './baloes.ts'
import { montaCenario } from '../nucleo/cenario.ts'
import { criaCortina } from '../nucleo/cortina.ts'
import { enquadra } from '../nucleo/enquadra.ts'
import { criaEquipe } from './equipe.ts'
import { criaFinal, type Final } from './finais.ts'
import { montaObjetos } from './objetos.ts'
import { criaPlateia } from './plateia.ts'
import { criaRelogio } from './relogio.ts'

/** O que sobe ao palco: uma situação, ou a chegada da profissão. */
export interface Ato {
  jogador: string
  titulo: string
  fala: string
  /** decide se é boa ou má notícia */
  valor: number
  /** o objeto da cena vai para a mão da pessoa na virada */
  presente?: boolean
  /** citação do tema depois do resultado */
  vinheta: string
  /** a segunda linha da placa, já escrita */
  resultado: string
  cena: Cena
}
const s = (ms: number) => ms / 1000
const [MONTA, VIRADA, FIM] = [s(TEMPOS.monta), s(TEMPOS.plateia), s(TEMPOS.plateia + TEMPOS.resultado)]
/** Escala do palco sobre 480 de altura: sobra o fosso da plateia. */
const PALCO = 0.87
/** O que precisa caber de lado a lado no celular em pé. */
const LARGURA = 392
const [CHAO, PES, TAMANHO] = [466, 405, 1.6]
/** Se o final não chegar do servidor, a cena não espera para sempre. */
const PACIENCIA = 3

interface Opcoes {
  app: Application
  /** onde entram os balões */
  camada: HTMLElement
  peca: (id: string) => Texture
  textura: (id: string, cara: Cara) => Texture
  cor: (id: string) => string
  jogadores: string[]
  ato: Ato
  /** o que a pessoa carrega */
  objeto: Texture | null
  semente: number
  /** o pano fechou: o mapa atrás pode sumir ou voltar */
  aoCobrir(coberto: boolean): void
  /** a plateia já pode apertar */
  aoComecar(): void
  aoVirar(): void
}

/** Uma cena inteira, do fechar ao abrir da cortina. Feita e desfeita a cada situação. */
export function abrePalco({ app, camada, peca, textura, cor, jogadores, ato, objeto, semente, aoCobrir, aoComecar, aoVirar }: Opcoes) {
  const { cena, jogador, valor } = ato
  const raiz = new Container()
  const fosso = new Graphics()
  const miolo = new Container()
  const corte = new Graphics()
  const cortina = criaCortina(peca)
  const plateia = criaPlateia(jogadores, jogador)
  const baloes = criaBaloes(semente, cor)
  miolo.mask = corte
  raiz.addChild(fosso, miolo, corte, cortina.raiz, plateia.raiz)
  app.stage.addChild(raiz)
  camada.append(baloes.raiz)

  const { z, topo } = enquadra(app.screen.width, app.screen.height, PALCO, LARGURA, 0.5)
  const [esquerda, direita] = [200 - app.screen.width / 2 / z, 200 + app.screen.width / 2 / z]
  miolo.scale.set(z)
  miolo.position.set(app.screen.width / 2 - 200 * z, topo)

  const cenario = montaCenario(cena, peca, esquerda, direita)
  const objetos = montaObjetos(cena.objetos, peca)
  const equipe = criaEquipe(semente, esquerda, direita)
  const ator = criaBoneco(jogador, textura)
  ator.raiz.scale.set(TAMANHO)
  ator.senta(objetos.leva)
  // mão ocupada pela cena não segura mais nada
  if (!ato.presente && !objetos.leva && !cena.objetos.some((o) => o.movimento === 'gruda-na-mao')) ator.segura(objeto)
  const placa = criaPlaca(peca, ato)
  miolo.addChild(cenario.raiz, objetos.atras, ator.raiz, objetos.frente, equipe.raiz, placa)

  const relogio = criaRelogio(-MONTA - s(TEMPOS.fecha), VIRADA, PACIENCIA)
  let t = relogio.t()
  let final: Final | null = null
  let fim: ReturnType<typeof criaFinal> | undefined
  let coberto = false
  let falou = false
  let acabou = () => {}
  const pronta = new Promise<void>((ok) => (acabou = ok))

  const cobre = (sim: boolean) => {
    if (sim !== coberto) {
      aoCobrir(sim)
      som.abafa(sim)
    }
    coberto = sim
    miolo.visible = fosso.visible = plateia.raiz.visible = sim
  }
  const pose = (): [NomeDaPose, Cara?] => {
    if (t < 1.1) return ['parado']
    if (t < 2.4) return [cena.ator.antes as NomeDaPose]
    if (t < VIRADA) return [cena.ator.susto as NomeDaPose, 'oh']
    if (final === 'zoado') return [valor < 0 ? 'desespero' : 'ombros']
    if (final === 'ajudado') return [reacao(jogador, 1)]
    return [(cena.ator.depois as NomeDaPose | undefined) ?? reacao(jogador, valor)]
  }
  const humor = (): Humor => (t < 0 ? 'papo' : t < 2.2 ? 'atento' : t < VIRADA ? 'tenso' : final ?? 'neutro')

  const vira = () => {
    aoVirar()
    som.musica(null)
    som.abreEspaco(8, 0.6)
    som.toca(cena.som.virada ?? 'pancada-mole', { peso: Math.min(1, Math.abs(valor) / 1000) })
    ator.pancada(valor < 0 ? 3 : -2)
    if (ato.presente) {
      objetos.frente.visible = false
      ator.segura(objeto)
    }
    const maos = plateia.publico.map((a) => ({ x: (a.em.x + a.mao().x * plateia.escala() - miolo.x) / z, y: CHAO + 20 }))
    fim = criaFinal(final!, peca, { x: ator.raiz.x, y: ator.raiz.y }, maos, esquerda, direita)
    miolo.addChildAt(fim.raiz, miolo.getChildIndex(placa))
  }

  /** O que se ouve em cada momento, uma vez só. */
  const trilha: [quando: number, evento: () => string][] = [
    [2.4, () => 'amigo-susto'],
    [-MONTA - s(TEMPOS.fecha), () => 'cortina-fecha'],
    [-MONTA + 0.25, () => 'cortina-abre'],
    [-1.1, () => 'voo-sobe'],
    [-0.4, () => 'corda-range'],
    [0.5, () => 'pancada-mole'],
    [0.7, () => 'rato-tonto'],
    [2.5, () => 'plateia-ooh'],
    [VIRADA + 0.12, () => (valor < 0 ? 'amigo-dor' : 'amigo-ganhou')],
    [VIRADA + 0.25, () => (valor < 0 ? 'dinheiro-perde' : valor >= 800 ? 'dinheiro-muito' : 'dinheiro-pouco')],
    [VIRADA + 0.55, () => ({ zoado: 'plateia-riso', ajudado: 'plateia-palmas', neutro: 'grilo' })[final ?? 'neutro']],
    [VIRADA + 0.6, () => ({ zoado: 'tomate', ajudado: 'confete', neutro: 'grilo' })[final ?? 'neutro']],
    [VIRADA + 1.5, () => ato.vinheta],
    [FIM, () => 'cortina-fecha'],
  ]
  trilha.sort(([a], [b]) => a - b)
  const quadro = ({ deltaMS }: { deltaMS: number }) => {
    const dt = Math.min(0.05, deltaMS / 1000)
    const passo = relogio.avanca(dt, !!final)
    const { antes } = passo
    t = passo.t
    if (passo.desistiu) final ??= 'neutro'
    while (trilha[0] && t >= trilha[0][0]) {
      const [quando, evento] = trilha.shift()!
      if (t - quando < 0.3) som.toca(evento(), { timbre: timbre(jogador) }) // pulou: o que ficou para trás não toca
    }
    const { width: w, height: h } = app.screen
    const chao = CHAO * z
    const k = t - VIRADA
    if (antes < 0 && t >= 0) {
      som.abafa(false)
      som.musica(final ? null : 'palco-tensao')
      if (!final) {
        aoComecar()
        baloes.desvia() // os botões acabaram de aparecer
      }
    }
    if (antes < VIRADA && t >= VIRADA) vira()
    const vibra = k > 0 && !calmo ? Math.sin(k * 26) * Math.exp(-k * 3.4) : 0
    const falta = calmo ? 0 : 1 - suave((t + MONTA) / (MONTA - 0.25))

    // cortina: fecha sobre o mapa, abre no palco e, no fim, o contrário
    const saida = t - FIM
    const aberta = t < -MONTA ? 1 - suave((t + MONTA + s(TEMPOS.fecha)) / s(TEMPOS.fecha)) : saida < 0 ? suave((t + MONTA - 0.3) / 1.1) : saida < s(TEMPOS.volta) / 2 ? 1 - suave(saida / (s(TEMPOS.volta) / 2)) : suave((saida * 1000) / (TEMPOS.volta / 2) - 1)
    cobre(t >= -MONTA && saida < s(TEMPOS.volta) / 2)
    // sobre o mapa, a cortina vai até embaixo; no palco, para nas tábuas
    cortina.atualiza(aberta, t, w, h, coberto ? chao : h, coberto ? Math.min(35 * z, w * 0.05) : 0)
    cortina.raiz.y = coberto ? topo : 0

    if (coberto) {
      fosso.clear().rect(0, 0, w, h).fill(0x120c2e)
      corte.clear().rect(0, topo, w, chao).fill(0)
      cenario.atualiza(t, falta, vibra)
      const [qual, cara] = pose()
      ator.faz(qual, cara)
      ator.atualiza(dt)
      const mao = ator.mao()
      const onde = objetos.atualiza(t, Math.min(1, Math.max(0, t / VIRADA)), falta, vibra, { x: ator.raiz.x + mao.x * TAMANHO, y: ator.raiz.y + mao.y * TAMANHO }, esquerda, direita, k > 0)
      ator.raiz.position.set(onde ? onde.x : cena.ator.x, onde ? onde.y : PES)
      equipe.atualiza(t, dt, final !== 'neutro')
      fim?.atualiza(k)
      placa.visible = k > 0
      if (k > 0) placa.scale.set(calmo ? 1 : 1 + Math.exp(-k * 5) * Math.sin(k * 16) * 0.3)
      plateia.atualiza(t, dt, humor(), w, h, miolo.x + ator.raiz.x * z)
      if (saida < -0.6) baloes.atualiza(t, humor(), plateia.publico, plateia.escala(), w)
      if (k > 0.9 && !falou) {
        falou = true
        baloes.ultima(ato.fala, plateia.publico, plateia.escala(), w)
      }
    }
    if (saida >= s(TEMPOS.volta)) acabou()
  }
  app.ticker.add(quadro)

  return {
    pronta,
    toque(id: string, qual: 'zoar' | 'ajudar') {
      plateia.toque(id)
      som.toca(qual === 'zoar' ? 'amigo-zoa' : 'amigo-torce', { timbre: timbre(id), peso: 0.3 })
    },
    /** O servidor decidiu. Se veio antes da hora, alguém pulou: vai direto para a virada. */
    decide(f: Final, pulou: boolean) {
      final ??= f
      if (pulou && t < VIRADA) relogio.pula(VIRADA - 0.02)
    },
    /** Segundo "Pular": já se viu o resultado. */
    encerra() {
      if (t > VIRADA && t < FIM) relogio.pula(FIM)
    },
    desmonta() {
      if (raiz.destroyed) return // a tela saiu no meio da cena
      app.ticker.remove(quadro)
      baloes.desmonta()
      equipe.desmonta()
      raiz.destroy({ children: true })
      if (coberto) aoCobrir(false)
      som.abafa(false)
      acabou()
    },
  }
}

const suave = (v: number) => {
  const k = Math.max(0, Math.min(1, v))
  return k * k * (3 - 2 * k)
}

function criaPlaca(peca: (id: string) => Texture, { titulo, valor, resultado }: Ato) {
  const raiz = new Container({ x: 200, y: 86 })
  const texto = (t: string, y: number, fill: number) => {
    const e = new Text({ text: t, resolution: 4, style: { fontFamily: 'Patrick Hand', fontSize: 20, fill } })
    e.anchor.set(0.5)
    e.scale.set(Math.min(1, 172 / e.width)) // título comprido encolhe para caber no papel
    e.position.set(4, y)
    return e
  }
  raiz.addChild(new Sprite(peca('placa-papel')), texto(titulo, -9, 0x1c1440), texto(resultado, 11, valor < 0 ? 0xc4303a : 0x1f6d4a))
  return raiz
}
