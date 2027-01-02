import type { Container } from 'pixi.js'
import { calmo } from '../nucleo/ritmo.ts'
import { AREA } from './ilha.ts'

/** Altura do mapa que cabe na tela: seguindo alguém, e alguém andando. */
const PERTO = 330
const ANDANDO = 380
/** A ilha sem o mar em volta. */
const ILHA = { w: AREA.w - 560, h: AREA.h - 330 }

/** Segue quem está na vez com atraso suave e nunca mostra o vazio fora do mar. */
export function criaCamera(mundo: Container) {
  const alvo = { x: 0, y: 0, altura: PERTO }
  let tudo = false
  let agora: { x: number; y: number; z: number } | undefined
  return {
    // quem está na vez fica um pouco abaixo do meio: em cima há o varal, maior no celular em pé
    segue(x: number, y: number, andando: boolean) {
      Object.assign(alvo, { x, y, altura: andando ? ANDANDO : PERTO })
    },
    mostraTudo(sim: boolean) {
      tudo = sim
    },
    atualiza(largura: number, altura: number, segundos: number) {
      const cobre = Math.max(largura / AREA.w, altura / AREA.h)
      const cabe = Math.min(largura / ILHA.w, altura / ILHA.h)
      // em pé, a ilha inteira cabe e sobra mar pintado de fundo
      const longe = largura > altura ? Math.max(cobre, cabe) : cabe
      const quer = tudo
        ? { x: AREA.x + AREA.w / 2, y: AREA.y + AREA.h / 2, z: longe }
        : { x: alvo.x, y: alvo.y - (largura > altura ? 22 : 34), z: Math.max(longe, altura / alvo.altura) }
      const k = calmo || !agora ? 1 : Math.min(1, segundos * 3.6)
      agora ??= quer
      agora = { x: agora.x + (quer.x - agora.x) * k, y: agora.y + (quer.y - agora.y) * k, z: agora.z + (quer.z - agora.z) * k }
      const { z } = agora
      const prende = (v: number, inicio: number, tamanho: number, tela: number) =>
        tela / z >= tamanho ? inicio + tamanho / 2 : Math.max(inicio + tela / 2 / z, Math.min(inicio + tamanho - tela / 2 / z, v))
      mundo.scale.set(z)
      mundo.position.set(largura / 2 - prende(agora.x, AREA.x, AREA.w, largura) * z, altura / 2 - prende(agora.y, AREA.y, AREA.h, altura) * z)
    },
  }
}
