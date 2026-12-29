import type { Pose } from './pose.ts'

const s = Math.sin

export const palmas: Pose = (t) => ({ bra: [-0.15, -0.15], cot: [-1.35 - s(t * 14) * 0.22, -1.35 - s(t * 14) * 0.22], mao: ['aberta', 'aberta'], cara: 'riso', frente: true })
