import { z } from 'zod'
import { Cena } from './conteudo.ts'
import { QualMinigame } from './minigame.ts'

const Id = z.string().max(40)
const Reais = z.int()

// casa -1 é a largada; depois da última casa, quem anda chegou
const Posicao = z.object({ trecho: Id, casa: z.int().min(-1) })

const Jogador = z.object({
  id: Id,
  profissao: Id.nullable(),
  posicao: Posicao,
  dinheiro: Reais.min(0),
  divida: Reais.min(0),
  bens: z.array(z.object({ id: Id, valor: Reais })),
})
export type Jogador = z.infer<typeof Jogador>

const Etapa = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('girar') }),
  z.object({ tipo: z.literal('caminho'), passos: z.int().positive() }),
  z.object({ tipo: z.enum(['aposta', 'mista']), situacao: Id, versao: z.int().min(0) }),
  /** `qual` só vem do modo teste; sem ele, vale o rodízio */
  z.object({ tipo: z.literal('minigame'), numero: z.int(), qual: QualMinigame.optional() }),
  z.object({ tipo: z.literal('fim') }),
])

const Motivo = z.enum(['inicio', 'sorte', 'aposta', 'mista', 'reviravolta', 'pagamento', 'chegada', 'emprestimo', 'minigame'])
export type Motivo = z.infer<typeof Motivo>

export const Partida = z.object({
  semente: z.int(),
  sorteio: z.int(),
  turno: z.int().positive(),
  etapa: Etapa,
  ordem: z.array(Id).min(2),
  vez: Id,
  jogadores: z.array(Jogador).min(2),
  chegadas: z.array(Id),
  votos: z.array(Id),
  baralho: z.array(Id),
  /** a última variação que saiu de cada situação */
  versoes: z.record(Id, z.int()),
  /** quantos já saíram, para o rodízio */
  minigames: z.int(),
  extrato: z.array(z.object({ turno: z.int(), jogador: Id, motivo: Motivo, valor: Reais, divida: Reais })),
})
export type Partida = z.infer<typeof Partida>

const Resultado = z.object({ jogador: Id, lugar: z.int().positive(), dinheiro: Reais, divida: Reais, patrimonio: Reais })
export type Resultado = z.infer<typeof Resultado>

export const Acontecimento = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('ordem'), ordem: z.array(Id) }),
  z.object({ tipo: z.literal('girou'), jogador: Id, valor: z.int() }),
  z.object({ tipo: z.literal('andou'), jogador: Id, posicao: Posicao }),
  z.object({ tipo: z.literal('escolheu'), jogador: Id, opcao: Id }),
  z.object({ tipo: z.literal('situacao'), jogador: Id, titulo: z.string(), fala: z.string(), valor: Reais, cena: Cena }),
  z.object({ tipo: z.literal('dinheiro'), jogador: Id, motivo: Motivo, valor: Reais }),
  z.object({ tipo: z.literal('emprestimo'), jogador: Id, valor: Reais, divida: Reais }),
  z.object({ tipo: z.literal('profissao'), jogador: Id, profissao: Id, cena: Cena }),
  z.object({ tipo: z.literal('chegou'), jogador: Id, lugar: z.int() }),
  z.object({ tipo: z.literal('votacao') }),
  z.object({ tipo: z.literal('ausente'), jogador: Id }),
  z.object({ tipo: z.literal('fim'), porVoto: z.boolean() }),
])
export type Acontecimento = z.infer<typeof Acontecimento>

export const Acao = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('girar') }),
  z.object({ tipo: z.literal('escolher'), opcao: Id }),
  z.object({ tipo: z.literal('votar'), jogador: Id, encerrar: z.boolean() }),
])
export type Acao = z.infer<typeof Acao>
/** Só o servidor manda: o resultado do minigame que ele mesmo conduziu. */
export interface Premiacao {
  tipo: 'premiar'
  premios: Record<string, number>
}

/** O que uma tela pode saber: sem semente, baralho nem extrato, e sem os totais alheios depois da primeira chegada. */
export const Visao = z.object({
  turno: z.int(),
  etapa: z.enum(['girar', 'caminho', 'aposta', 'mista', 'minigame', 'fim']),
  vez: Id,
  jogadores: z.array(
    Jogador.pick({ id: true, profissao: true, posicao: true }).extend({
      chegou: z.boolean(),
      totais: z.object({ dinheiro: Reais, divida: Reais, patrimonio: Reais }).nullable(),
    }),
  ),
  /** o caso que a pessoa precisa decidir */
  pergunta: z.object({ titulo: z.string(), texto: z.string() }).nullable(),
  opcoes: z.array(z.object({ id: Id, dobro: z.boolean(), valores: z.array(Reais), texto: z.string().optional() })),
  /** quem quer encerrar; nulo enquanto a votação não abriu */
  votacao: z.array(Id).nullable(),
  resultado: z.array(Resultado).nullable(),
})
export type Visao = z.infer<typeof Visao>
