import { z } from 'zod'

const Reais = z.int()
const Chance = z.number().min(0).max(1)
const PorFaixa = z.object({ baixo: Chance, meio: Chance, cima: Chance })
const Intervalo = z.object({ de: Reais, ate: Reais })

const TipoCasa = z.enum(['sorte', 'aposta', 'mista', 'reviravolta', 'pagamento', 'profissao'])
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
  pagamento: z.object({ valor: Reais }),
})

export const Personagem = z.object({ id: z.string(), nome: z.string(), cor: z.string() })
export type Personagem = z.infer<typeof Personagem>

export const Situacao = z.object({
  id: z.string(),
  titulo: z.string(),
  fala: z.string(),
  tipo: z.literal('sorte'),
  efeito: z.object({ dinheiro: Reais }),
})

export interface Conteudo {
  mapa: Mapa
  economia: z.infer<typeof Economia>
  personagens: Personagem[]
  situacoes: z.infer<typeof Situacao>[]
}
