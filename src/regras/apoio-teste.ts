import { Economia, Mapa, type Conteudo, type TipoCasa } from '../contratos/conteudo.ts'
import type { Partida } from '../contratos/partida.ts'
import economia from '../../conteudo/economia.json' with { type: 'json' }
import mapa from '../../conteudo/mapa.json' with { type: 'json' }
import personagens from '../../conteudo/personagens.json' with { type: 'json' }

const cena = { cenario: { id: 'x', camadas: [{ peca: 'x', plano: 'fundo', x: 0, y: 0 }] }, objetos: [], ator: { antes: 'parado', susto: 'desespero', depois: 'murcho', x: 200 }, som: {} }
type Situacao = Conteudo['situacoes'][number]
const comum = { profissoes: [], interna: false, cena }
export const sorte = (id: string, dinheiro: number, extra: Partial<Pick<Situacao, 'profissoes' | 'interna'>> = {}): Situacao => ({ ...comum, id, tipo: 'sorte', versoes: [{ titulo: id, fala: '', dinheiro }], ...extra })
const dilema = (tipo: 'aposta' | 'mista'): Situacao => ({ ...comum, id: tipo, tipo, versoes: [1, 2].map((n) => ({ titulo: `${tipo} ${n}`, pergunta: 'E aí?', opcoes: ['calmo', 'doido'], seguro: 'calma', ganhou: 'deu', perdeu: 'não deu' })) })
const vira = (lado: 'ganha' | 'perde'): Situacao => ({ ...comum, id: `vira-${lado}`, tipo: 'reviravolta', lado, versoes: [{ titulo: lado, fala: '' }] })
const profissao = (i: number) => ({ id: `p${i}`, nome: `P${i}`, salario: 100 * i, objeto: 'x', fala: '', cena, vantagem: { texto: '', motivo: 'sorte' as const, quando: 'ganha' as const, fator: 1.5 } })

export const conteudo: Conteudo = {
  mapa: Mapa.parse(mapa),
  economia: Economia.parse(economia),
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
