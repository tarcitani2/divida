import type { Pose } from './pose.ts'

const s = Math.sin

export const cima: Pose = (t) => ({ bra: [2.55 + s(t * 6) * 0.05, 0.7], cot: [0.15, -1.2], mao: ['aponta', 'punho'], cara: 'oh' })
