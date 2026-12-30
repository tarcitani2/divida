import { z } from 'zod'
import { QualMinigame } from './minigame.ts'

const Id = z.string().max(40)
// o endereço da página só traz texto: `#teste&tipo=andar&casas=3`
const Numero = z.coerce.number().int()

/** O que o modo teste pode mandar acontecer, sem esperar a sorte. */
export const Ensaio = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('comecar'), quantos: Numero.min(2).max(12).default(4) }),
  /** sem `versao`, vale o primeiro texto */
  z.object({ tipo: z.literal('situacao'), id: Id, versao: Numero.min(0).default(0) }),
  z.object({ tipo: z.literal('profissao'), id: Id }),
  z.object({ tipo: z.literal('minigame'), qual: QualMinigame }),
  /** a roleta para onde a pessoa mandar */
  z.object({ tipo: z.literal('andar'), casas: Numero.min(1).max(60) }),
  /** põe quem está na vez no fim de um trecho: girar de novo passa pela bifurcação ou pela chegada */
  z.object({ tipo: z.literal('ir'), trecho: Id }),
  z.object({ tipo: z.literal('dinheiro'), valor: Numero.min(-100_000).max(100_000) }),
  /** três já chegaram e a votação está aberta */
  z.object({ tipo: z.literal('votacao') }),
  z.object({ tipo: z.literal('fim') }),
])
export type Ensaio = z.infer<typeof Ensaio>

/** As situações que existem neste PC, para o painel de teste listar. */
export const Repertorio = z.array(z.object({ id: Id, tipo: z.string(), titulos: z.array(z.string()) }))
export type Repertorio = z.infer<typeof Repertorio>
