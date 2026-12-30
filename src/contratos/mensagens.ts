import { z } from 'zod'
import { Mapa, Personagem, Profissao } from './conteudo.ts'
import { Ensaio, Repertorio } from './ensaio.ts'
import { Gesto, QualMinigame, Vista } from './minigame.ts'
import { Turma } from './turma.ts'
import { Acao, Acontecimento, Visao } from './partida.ts'

/** Aumente quando uma mensagem mudar de forma incompatível. */
export const PROTOCOLO = 8

const Id = z.string().max(40)
const Nome = z.string().trim().min(1).max(24)
const Senha = z.string().max(40)

/** O que a tela pede. O turno evita que um clique repetido valha para o próximo jogador. */
export const Pedido = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('ola'), chave: z.string().min(16).max(64), apelido: Nome, senha: Senha }),
  z.object({ tipo: z.literal('olhar'), personagem: Id.nullable() }),
  z.object({ tipo: z.literal('pegar'), personagem: Id }),
  z.object({ tipo: z.literal('soltar'), personagem: Id }),
  z.object({ tipo: z.literal('jogar'), turno: z.int(), acao: Acao }),
  z.object({ tipo: z.literal('reivindicar'), jogador: Id }),
  // plateia: muda o show, nunca o resultado
  z.object({ tipo: z.literal('grita'), qual: z.enum(['zoar', 'ajudar']) }),
  z.object({ tipo: z.literal('pular') }),
  z.object({ tipo: z.literal('gesto'), jogador: Id, gesto: Gesto }),
  /** toques no loading desde a última mensagem */
  z.object({ tipo: z.literal('embala'), toques: z.int().min(1).max(20) }),
  // daqui para baixo, só o dono da sala
  z.object({ tipo: z.literal('abrir'), nome: Nome, senha: Senha }),
  z.object({ tipo: z.literal('fechar') }),
  z.object({ tipo: z.literal('link') }),
  /** o código secreto da tela inicial: os amigos entram no elenco */
  z.object({ tipo: z.literal('liberar') }),
  z.object({ tipo: z.literal('nova') }),
  z.object({ tipo: z.literal('retomar') }),
  z.object({ tipo: z.literal('comecar') }),
  /** modo teste; nulo volta para a partida de verdade */
  z.object({ tipo: z.literal('ensaiar'), ensaio: Ensaio.nullable() }),
  z.object({ tipo: z.literal('tirar'), pessoa: Id }),
  z.object({ tipo: z.literal('responder'), pessoa: Id, aceita: z.boolean() }),
])
export type Pedido = z.infer<typeof Pedido>

const Aberta = z.object({
  nome: z.string(),
  temSenha: z.boolean(),
  /** endereços na rede de casa ou na rede virtual */
  enderecos: z.array(z.string()),
  link: z.discriminatedUnion('estado', [
    z.object({ estado: z.literal('nao') }),
    z.object({ estado: z.literal('preparando') }),
    z.object({ estado: z.literal('pronto'), url: z.string() }),
    z.object({ estado: z.literal('falhou') }),
  ]),
})
export type Aberta = z.infer<typeof Aberta>

/** O que o servidor conta. */
export const Aviso = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('bem-vindo'),
    protocolo: z.literal(PROTOCOLO),
    versao: z.string(),
    dono: z.boolean(),
    sala: z.string().nullable(),
    temSenha: z.boolean(),
    mapa: Mapa,
    profissoes: z.array(Profissao.omit({ cenario: true })),
    alerta: z.string().nullable(),
  }),
  // nome e rosto dos amigos só vão para quem já entrou na sala
  z.object({
    tipo: z.literal('elenco'),
    /** quem dá para escolher */
    personagens: z.array(Personagem),
    /** todos os genéricos: partida salva pode citar um que saiu da escolha */
    genericos: z.array(Personagem),
    /** a arte dos amigos; nula enquanto ninguém fez o código */
    turma: Turma.pick({ folha: true, imagem: true }).nullable(),
  }),
  z.object({
    tipo: z.literal('sala'),
    momento: z.enum(['escolha', 'partida']),
    eu: Id,
    aberta: Aberta.nullable(),
    /** a partida é do modo teste: não fica salva */
    ensaio: z.boolean(),
    pessoas: z.array(z.object({ id: Id, apelido: z.string(), dono: z.boolean(), pegou: z.array(Id), olhando: Id.nullable() })),
    /** quem esta tela pode jogar */
    meus: z.array(Id),
    lugares: z.array(z.object({ jogador: Id, apelido: z.string(), conectado: z.boolean() })),
    /** quem perdeu a chave e espera o ok do dono; só o dono recebe */
    pedidos: z.array(z.object({ pessoa: Id, apelido: z.string(), jogador: Id })),
    /** milissegundos até o jogo jogar pela pessoa */
    prazo: z.number().nullable(),
    partida: Visao.nullable(),
    acontecimentos: z.array(Acontecimento),
  }),
  z.object({
    tipo: z.literal('plateia'),
    zoeira: z.int(),
    ajuda: z.int(),
    /** de quem foi o último toque, para o assento certo se mexer */
    jogador: Id.nullable(),
    qual: z.enum(['zoar', 'ajudar']).nullable(),
    /** nulo enquanto ainda dá para apertar */
    final: z.enum(['neutro', 'zoado', 'ajudado']).nullable(),
    /** acabou antes da hora: a tela vai direto para o resultado */
    pulou: z.boolean(),
  }),
  z.object({
    tipo: z.literal('minigame'),
    qual: QualMinigame,
    fase: z.enum(['explica', 'joga', 'acabou']),
    /** milissegundos até a largada */
    faltam: z.number(),
    vista: Vista.nullable(),
    premios: z.record(Id, z.int()).nullable(),
  }),
  z.object({ tipo: z.literal('repertorio'), situacoes: Repertorio }),
  /** embalo somado do loading, de 0 a 1 */
  z.object({ tipo: z.literal('embalo'), v: z.number() }),
  z.object({ tipo: z.literal('recusa'), motivo: z.string() }),
])
export type Aviso = z.infer<typeof Aviso>

/** Por que o servidor encerrou a conexão. Com estes códigos, a tela não tenta de novo. */
export const FECHOU = { outraJanela: 4001, tirado: 4002, salaFechada: 4003 } as const

/** Anúncio na rede, por UDP. */
export const Anuncio = z.object({
  jogo: z.literal('divida'),
  protocolo: z.int(),
  sala: z.string().max(40),
  porta: z.int().min(1).max(65535),
  nome: Nome,
  dono: Nome,
  quantos: z.int().min(0).max(99),
  temSenha: z.boolean(),
  comecou: z.boolean(),
})
export type Anuncio = z.infer<typeof Anuncio>
export const PORTA_DO_ANUNCIO = 45871
