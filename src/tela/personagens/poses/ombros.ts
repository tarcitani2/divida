import type { Pose } from './pose.ts'

const s = Math.sin

export const ombros: Pose = (t) => ({ bra: [0.55 + s(t * 3) * 0.05, 0.55 + s(t * 3) * 0.05], cot: [1.15, 1.15], mao: ['aberta', 'aberta'], tomba: 0.04 })
