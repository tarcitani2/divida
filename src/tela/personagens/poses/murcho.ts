import type { Pose } from './pose.ts'

const s = Math.sin

export const murcho: Pose = (t) => ({ bra: [0.02, 0.02], cot: [-0.1, -0.1], mao: ['aberta', 'aberta'], cara: 'triste', tomba: 0.09 + s(t * 1.6) * 0.02, curva: 7 })
