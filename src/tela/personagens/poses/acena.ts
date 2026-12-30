import type { Pose } from './pose.ts'

const s = Math.sin

export const acena: Pose = (t) => ({ bra: [0.2, 1.35], cot: [-0.25, 1.35 + s(t * 9) * 0.35], mao: ['punho', 'aberta'], cara: 'riso', tomba: s(t * 4) * 0.03 })
