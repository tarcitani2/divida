import { z } from 'zod'

const Reais = z.int()
const Chance = z.number().min(0).max(1)
const PorFaixa = z.object({ baixo: Chance, meio: Chance, cima: Chance })
const Intervalo = z.object({ de: Reais, ate: Reais })

const TipoCasa = z.enum(['sorte', 'aposta', 'mista', 'reviravolta', 'pagamento', 'profissao', 'minigame'])
export type TipoCasa = z.infer<typeof TipoCasa>

export const Mapa = z.object({
  largada: z.string(),
  trechos: z.array(
    z.object({
      id: z.string(),
      dobro: z.boolean().default(false),
      segue: z.array(z.string()),
      casas: z.array(TipoCasa).min(1),
    }),
  ),
})
export type Mapa = z.infer<typeof Mapa>

export const Economia = z.object({
  dinheiroInicial: Reais,
  roleta: z.array(z.int().positive()).min(1),
  reviravolta: z.object({
    chanceBoa: PorFaixa,
    chanceBoaNoFinal: PorFaixa,
    ganhoDe: Reais,
    ganhoAte: Reais,
    ganhoNoFinal: z.number(),
    perdaDe: Chance,
    perdaAte: Chance,
  }),
  emprestimo: z.object({ juros: z.number().min(0) }),
  chegada: z.array(Reais),
  aposta: z.object({ seguro: Reais, arriscado: z.object({ chance: Chance, ganha: Reais, perde: Reais }) }),
  mista: z.object({ cauteloso: Intervalo, ousado: Intervalo }),
  /** o de quem ainda não tem profissão */
  pagamento: z.object({ valor: Reais }),
  /** chance de a casa de Sorte trazer o azar de ofício */
  propria: Chance,
  minigame: z.object({
    /** do primeiro lugar em diante; o resto não ganha nada */
    premios: z.array(Reais).min(1),
    castigo: Reais,
    conta: z.object({ maioriaPagou: Reais, pagou: Reais, escapou: Reais, pego: Reais, todos: Reais }),
  }),
})

export const Personagem = z.object({ id: z.string(), nome: z.string(), cor: z.string() })
export type Personagem = z.infer<typeof Personagem>

const Camada = z.object({ peca: z.string(), plano: z.string(), x: z.number(), y: z.number() })
export const Cenario = z.object({ id: z.string(), camadas: z.array(Camada).min(1) })

/** Um objeto de cena. O que tem `virada` é o que acontece aos 4 segundos. */
const Objeto = z.object({
  peca: z.string(),
  /** outra peça que entra no lugar depois da virada */
  depois: z.string().optional(),
  movimento: z.string().optional(),
  virada: z.boolean().default(false),
  x: z.number().optional(),
  y: z.number().optional(),
  escala: z.number().default(1),
  /** peças presas a esta, que rodam conforme ela anda */
  rodas: z.array(z.object({ peca: z.string(), x: z.number(), y: z.number() })).default([]),
  /** o ator vai dentro, neste ponto do objeto, com as pernas escondidas */
  leva: z.object({ x: z.number(), y: z.number() }).optional(),
})
export type Objeto = z.infer<typeof Objeto>

const Montagem = z.object({
  cenario: z.string(),
  objetos: z.array(Objeto),
  ator: z.object({ antes: z.string(), susto: z.string(), depois: z.string(), x: z.number().default(200) }),
  som: z.record(z.string(), z.string()).default({}),
})
/** A montagem pronta para a tela: o cenário já vem com as camadas. */
export const Cena = Montagem.omit({ cenario: true }).extend({ cenario: Cenario })
export type Cena = z.infer<typeof Cena>

export const Situacao = z.object({
  id: z.string(),
  titulo: z.string(),
  fala: z.string(),
  tipo: z.literal('sorte'),
  efeito: z.object({ dinheiro: Reais }),
  /** só sai para estas profissões; vazia vale para todos */
  profissoes: z.array(z.string()).default([]),
  montagem: Montagem,
})

export const Profissao = z.object({
  id: z.string(),
  nome: z.string(),
  salario: Reais.min(0),
  /** peça que a pessoa passa a carregar */
  objeto: z.string(),
  cenario: z.string(),
  vantagem: z.object({
    texto: z.string(),
    motivo: z.enum(['sorte', 'aposta', 'mista', 'reviravolta']),
    quando: z.enum(['ganha', 'perde']),
    fator: z.number().min(0).max(2),
  }),
  fala: z.string(),
})

export interface Conteudo {
  mapa: Mapa
  economia: z.infer<typeof Economia>
  personagens: Personagem[]
  situacoes: (Omit<z.infer<typeof Situacao>, 'montagem'> & { cena: Cena })[]
  profissoes: (Omit<z.infer<typeof Profissao>, 'cenario'> & { cena: Cena })[]
}
