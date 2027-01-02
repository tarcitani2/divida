// Testa a tela inicial num navegador de verdade: código secreto, estreia dos amigos e volta do menu. Rode com `npm run navegador`.
import { deepEqual, equal, ok } from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { abreJogo, dorme } from './robo.ts'

type Jogo = Awaited<ReturnType<typeof abreJogo>>

const CODIGO = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const DEDO: [number, number][] = [[0, -90], [0, -90], [0, 90], [0, 90], [-90, 0], [90, 0], [-90, 0], [90, 0]]
const CENA = `!!document.querySelector('.estreia canvas')`
/** Passa do primeiro segundo, em que nada pula. */
const CARENCIA = 1800

const tela = (j: Jogo) => j.ve<string>(`document.querySelector('#jogo').dataset.tela`)
const naTela = (j: Jogo) => j.ve<boolean>(CENA)
const acabou = (j: Jogo) => j.ate(`!${CENA} && document.activeElement.textContent.startsWith('Começar')`)
const digita = async (j: Jogo) => {
  for (const t of CODIGO) await j.tecla(t)
}

/** Cada teste ganha um jogo novo, já na tela inicial, e não pode deixar erro no console. */
const caso = (nome: string, aparelho: Parameters<typeof abreJogo>[0], faz: (j: Jogo) => Promise<void>) =>
  test(nome, { timeout: 50_000 }, async () => {
    const j = await abreJogo(aparelho)
    try {
      await j.tecla('Escape') // do menu, Esc volta à tela inicial
      await j.ate(`!!document.querySelector('#jogo[data-tela="titulo"] .convite')`)
      await faz(j)
      deepEqual(j.erros, [])
    } finally {
      await j.fecha()
    }
  })

describe('tela inicial', { concurrency: 3 }, () => {
  caso('Enter colado no código não aperta Começar nem corta a festa', {}, async (j) => {
    await digita(j)
    await j.tecla('Enter')
    await j.ate(CENA)
    await j.tecla('Enter')
    await dorme(400)
    ok(await naTela(j))
    ok(existsSync(join(j.dados, 'amigos-liberados')))
    await dorme(CARENCIA)
    await j.tecla('Enter')
    await acabou(j)
    equal(await tela(j), 'titulo')
  })
  caso('volume, Alt, tecla Windows e setas não cortam a festa; espaço corta', {}, async (j) => {
    await digita(j)
    await j.ate(CENA)
    await dorme(CARENCIA)
    for (const t of ['AudioVolumeUp', 'Alt', 'Meta', 'ArrowUp', 'x']) await j.tecla(t)
    await dorme(200)
    ok(await naTela(j))
    await j.tecla(' ')
    await acabou(j)
  })
  caso('a festa acaba sozinha e devolve o foco ao Começar', {}, async (j) => {
    await digita(j)
    await j.ate(CENA)
    await acabou(j)
    equal(await tela(j), 'titulo')
  })
  caso('o foco sai do Começar na mesma hora em que o código termina', {}, async (j) => {
    for (const t of CODIGO.slice(0, -1)) await j.tecla(t)
    equal(await j.ve(`dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })), document.activeElement.tagName`), 'BODY')
  })
  caso('sem resposta do servidor, a tela inicial volta a funcionar', {}, async (j) => {
    await j.ve(`WebSocket.prototype.send = () => {}`)
    await digita(j)
    await j.ate(`document.querySelector('#jogo').inert`)
    await acabou(j)
    await j.tecla('Enter')
    await j.ate(`document.querySelector('#jogo').dataset.tela === 'principal'`)
  })
  caso('com o dedo: o toque que pula não atravessa a cena', { largura: 390, altura: 844, toque: true }, async (j) => {
    for (const [x, y] of DEDO) await j.desliza(x, y)
    await j.toca('.ultimas button:first-child')
    await j.toca('.ultimas button:last-child')
    await j.ate(CENA)
    await dorme(CARENCIA)
    await j.toca('.convite')
    await acabou(j)
    await dorme(300)
    equal(await tela(j), 'titulo')
  })
  caso('com "reduzir movimento", a cena parada mostra como seguir', { calmo: true }, async (j) => {
    await digita(j)
    await j.ate(CENA)
    await j.ate(`document.activeElement.ariaLabel === 'Continuar'`)
    await dorme(CARENCIA)
    await j.tecla('Enter')
    await acabou(j)
    equal(await tela(j), 'titulo')
  })
})
