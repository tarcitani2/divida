import { z } from 'zod'

const Id = z.string().max(40)

export const QualMinigame = z.enum(['batata', 'onibus', 'racha'])

/** O que uma pessoa pode fazer num minigame: uma tecla que aperta e solta, ou uma escolha. */
export const Gesto = z.enum(['aperta', 'solta', 'pagar', 'fugir'])
export type Gesto = z.infer<typeof Gesto>

const VistaBatata = z.object({ qual: z.literal('batata'), dono: Id.nullable(), fora: z.array(Id), travados: z.array(Id) })
export type VistaBatata = z.infer<typeof VistaBatata>

const VistaOnibus = z.object({
  qual: z.literal('onibus'),
  resta: z.number(),
  corredores: z.array(z.object({ id: Id, pos: z.number(), folego: z.number(), corre: z.boolean(), caido: z.boolean(), chegou: z.boolean() })),
})
export type VistaOnibus = z.infer<typeof VistaOnibus>

const VistaRacha = z.object({
  qual: z.literal('racha'),
  resta: z.number(),
  prontos: z.array(Id),
  /** nulo enquanto a escolha é segredo */
  revelado: z.record(Id, z.enum(['pagou', 'fugiu', 'pego'])).nullable(),
})
export type VistaRacha = z.infer<typeof VistaRacha>

export const Vista = z.discriminatedUnion('qual', [VistaBatata, VistaOnibus, VistaRacha])
export type Vista = z.infer<typeof Vista>
