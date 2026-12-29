import type { Pose } from './pose.ts'

const s = Math.sin

export const danca: Pose = (t) => ({ bra: [1.3 + s(t * 7) * 0.5, 1.3 - s(t * 7) * 0.5], cot: s(t * 7) > 0 ? [1.4, -1.4] : [-1.4, 1.4], mao: ['aberta', 'aberta'], cara: 'riso', tomba: s(t * 7) * 0.1 })
