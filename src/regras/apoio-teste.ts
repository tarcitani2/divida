import { Economia, Mapa, type Conteudo, type TipoCasa } from '../contratos/conteudo.ts'
import type { Partida } from '../contratos/partida.ts'
import mapa from '../../conteudo/mapa.json' with { type: 'json' }
import personagens from '../../conteudo/personagens.json' with { type: 'json' }

const cena = { cenario: { id: 'x', camadas: [{ peca: 'x', plano: 'fundo', x: 0, y: 0 }] }, objetos: [], ator: { antes: 'parado', susto: 'desespero', depois: 'murcho', x: 200 }, som: {} }
/** Fixa de propósito: mudar os valores do jogo não pode quebrar teste de regra. */
const ECONOMIA = Economia.parse({
  dinheiroInicial: 2000,
  roleta: [1, 2, 3, 4, 5, 6],
  reviravolta: { chanceBoa: { baixo: 0.75, meio: 0.5, cima: 0.3 }, chanceBoaNoFinal: { baixo: 0.9, meio: 0.5, cima: 0.2 }, ganhoDe: 600, ganhoAte: 1500, ganhoNoFinal: 1.5, perdaDe: 0.1, perdaAte: 0.3 },
  emprestimo: { juros: 0.2 },
  chegada: [1000, 600, 300],
  aposta: { seguro: 200, arriscado: { chance: 0.5, ganha: 900, perde: 500 } },
  mista: { cauteloso: { de: -100, ate: 300 }, ousado: { de: -800, ate: 1000 } },
  pagamento: { valor: 250 },
  propria: 0.25,
  minigame: { premios: [500, 300, 150], castigo: -150, conta: { maioriaPagou: 150, pagou: -150, escapou: 300, pego: -350, todos: -300 } },
})

type Situacao = Conteudo['situacoes'][number]
const comum = { profissoes: [], interna: false, cena }
export const sorte = (id: string, dinheiro: number, extra: Partial<Pick<Situacao, 'profissoes' | 'interna'>> = {}): Situacao => ({ ...comum, id, tipo: 'sorte', versoes: [{ titulo: id, fala: '', dinheiro }], ...extra })
const dilema = (tipo: 'aposta' | 'mista'): Situacao => ({ ...comum, id: tipo, tipo, versoes: [1, 2].map((n) => ({ titulo: `${tipo} ${n}`, pergunta: 'E aí?', opcoes: ['calmo', 'doido'], seguro: 'calma', ganhou: 'deu', perdeu: 'não deu' })) })
const vira = (lado: 'ganha' | 'perde'): Situacao => ({ ...comum, id: `vira-${lado}`, tipo: 'reviravolta', lado, versoes: [{ titulo: lado, fala: '' }] })
const profissao = (i: number) => ({ id: `p${i}`, nome: `P${i}`, salario: 100 * i, objeto: 'x', fala: '', cena, vantagem: { texto: '', motivo: 'sorte' as const, quando: 'ganha' as const, fator: 1.5 } })

export const conteudo: Conteudo = {
  mapa: Mapa.parse(mapa),
  economia: ECONOMIA,
  personagens,
  situacoes: [sorte('ganha', 1000), sorte('perde', -800), sorte('conta', -300), dilema('aposta'), dilema('mista'), vira('ganha'), vira('perde')],
  profissoes: Array.from({ length: 12 }, (_, i) => profissao(i + 1)),
}

/** Trilha de um tipo só, para testar uma casa por vez. A roleta anda sempre um. */
export const soCasas = (tipo: TipoCasa, extra: { dobro?: boolean; casas?: number } = {}): Conteudo => ({
  ...conteudo,
  economia: { ...conteudo.economia, roleta: [1] },
  mapa: {
    largada: 'inicio',
    trechos: [
      { id: 'inicio', dobro: extra.dobro ?? false, segue: ['final'], casas: Array(extra.casas ?? 50).fill(tipo) },
      { id: 'final', dobro: false, segue: [], casas: ['pagamento'] },
    ],
  },
})

/** Altera um jogador da partida, só em teste. */
export const muda = (p: Partida, id: string, campos: Partial<Partida['jogadores'][number]>): Partida => ({
  ...p,
  jogadores: p.jogadores.map((j) => (j.id === id ? { ...j, ...campos } : j)),
})

export const jogador = (p: Partida, id: string) => p.jogadores.find((j) => j.id === id)!
