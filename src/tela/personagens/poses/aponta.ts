import type { Pose } from './pose.ts'

const s = Math.sin

export const aponta: Pose = (t) => ({ bra: [0.2, 1.35 + s(t * 6) * 0.05], cot: [-0.3, 0.12], mao: ['punho', 'aponta'], cara: 'oh' })
