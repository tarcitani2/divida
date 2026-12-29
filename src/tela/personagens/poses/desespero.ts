import type { Pose } from './pose.ts'

const s = Math.sin

export const desespero: Pose = (t) => ({ bra: [2.35, 2.35], cot: [1.25, 1.25], mao: ['aberta', 'aberta'], cara: 'oh', tomba: s(t * 15) * 0.02 })
