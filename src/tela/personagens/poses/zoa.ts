import type { Pose } from './pose.ts'

const s = Math.sin

export const zoa: Pose = (t) => ({ bra: [-0.35, 1.45 + s(t * 8) * 0.1], cot: [-1.5, 0.1], mao: ['aberta', 'aponta'], cara: 'riso', tomba: s(t * 10) * 0.05 })
