import { z } from 'zod'
import { Mapa, Personagem } from './conteudo.ts'
import { Acao, Acontecimento, Visao } from './partida.ts'

/** Aumente quando uma mensagem mudar de forma incompatível. */
export const PROTOCOLO = 1

const Id = z.string().max(40)

/** O que a tela pede. O turno evita que um clique repetido valha para o próximo jogador. */
export const Pedido = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('pegar'), personagem: Id }),
  z.object({ tipo: z.literal('soltar'), personagem: Id }),
  z.object({ tipo: z.literal('comecar') }),
  z.object({ tipo: z.literal('jogar'), turno: z.int(), acao: Acao }),
])
export type Pedido = z.infer<typeof Pedido>

/** O que o servidor conta. */
export const Aviso = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('bem-vindo'),
    protocolo: z.int(),
    versao: z.string(),
    mapa: Mapa,
    personagens: z.array(Personagem),
    alerta: z.string().nullable(),
  }),
  z.object({
    tipo: z.literal('sala'),
    escolhas: z.array(z.object({ personagem: Id, minha: z.boolean() })),
    meus: z.array(Id),
    partida: Visao.nullable(),
    acontecimentos: z.array(Acontecimento),
  }),
  z.object({ tipo: z.literal('recusa'), motivo: z.string() }),
])
export type Aviso = z.infer<typeof Aviso>
