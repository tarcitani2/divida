import { z } from 'zod'
import { Personagem } from './conteudo.ts'

const Id = z.string().max(40)
const Cor = z.string().regex(/^#[0-9a-f]{6}$/i)
const Ponto = z.tuple([z.number(), z.number()])

/** Caras que todo personagem tem na folha, como `<id>-<cara>`. */
export type Cara = 'sorriso' | 'riso' | 'oh' | 'triste'

/** O que o esqueleto precisa saber de cada um. Medidas em unidades: 121 é a altura de uma pessoa. */
const Corpo = z.object({
  /** de pixel da folha para unidade */
  escala: z.number(),
  /** onde os braços encaixam, a partir do meio dos pés */
  ombros: z.tuple([Ponto, Ponto]),
  manga: Cor,
  pele: Cor,
  /** até onde a manga vai: 1 é o cotovelo, 2 o punho */
  cobre: z.number(),
  grossura: z.number(),
  barra: Cor.optional(),
  /** parte da altura, de cima para baixo, que aparece no retrato */
  busto: z.number().min(0.1).max(1),
  /** a cabeça vista de trás, na plateia: raios, cachos e o que reconhece cada um */
  nuca: z.object({
    a: z.number(),
    b: z.number(),
    cachos: z.int().min(0),
    fundo: z.number(),
    marcas: z.array(z.enum(['tufo', 'raspado', 'brinco', 'capuz', 'bone', 'palha', 'cartola', 'coque', 'laco', 'fone', 'gorro', 'fios', 'coroa', 'moicano'])),
  }),
})
export type Corpo = z.infer<typeof Corpo>

/** Folha de imagens no formato do PixiJS, com as medidas de cada corpo. */
export const Folha = z.object({
  frames: z.record(
    z.string(),
    z.object({
      frame: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
      anchor: z.object({ x: z.number(), y: z.number() }),
    }),
  ),
  meta: z.object({ image: z.string(), scale: z.string(), size: z.object({ w: z.number(), h: z.number() }) }),
  corpos: z.record(Id, Corpo),
})
export type Folha = z.infer<typeof Folha>

/** O conteúdo do pacote cifrado. */
export const Turma = z.object({
  personagens: z.array(Personagem).min(1).max(12),
  folha: Folha,
  /** WebP em base64 */
  imagem: z.string(),
  /** piadas internas, no mesmo formato de `conteudo/situacoes/` */
  situacoes: z.array(z.unknown()).default([]),
})
export type Turma = z.infer<typeof Turma>
