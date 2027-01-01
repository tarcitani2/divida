// Testa a partida num navegador de verdade, pelo modo teste: nada tapa nada, em tela larga e no celular. Rode com `npm run navegador`.
import { deepEqual, equal, ok } from 'node:assert/strict'
import { describe, test } from 'node:test'
import { abreJogo, dorme } from './robo.ts'

type Jogo = Awaited<ReturnType<typeof abreJogo>>
type Aparelho = NonNullable<Parameters<typeof abreJogo>[0]>

const CELULAR: Aparelho = { largura: 390, altura: 844, toque: true }
/** Quais pares de elementos à vista se encostam. */
const encostam = (j: Jogo, um: string, outro: string) =>
  j.ve<string[]>(`(() => {
    const vistos = (s) => [...document.querySelectorAll(s)].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => [e.textContent, e.getBoundingClientRect()])
    return vistos(${JSON.stringify(um)}).flatMap(([a, p]) => vistos(${JSON.stringify(outro)}).filter(([, q]) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom).map(([b]) => a + ' | ' + b))
  })()`)
const caso = (nome: string, aparelho: Aparelho, faz: (j: Jogo) => Promise<void>) =>
  test(nome, { timeout: 50_000 }, async () => {
    const j = await abreJogo(aparelho)
    try {
      await faz(j)
      deepEqual(j.erros, [])
    } finally {
      await j.fecha()
    }
  })

describe('partida', { concurrency: 3 }, () => {
  for (const [largura, altura, letra] of [[1280, 720, 'normal'], [1024, 600, 'normal'], [1280, 720, 'maior']] as const)
    caso(`${largura}x${altura}, letra ${letra}: as escolhas não tapam o cartão de quem joga`, { largura, altura, endereco: 'teste&tipo=situacao&id=churrasco&versao=1&quantos=9', guardado: { 'pref-letra': letra } }, async (j) => {
      await j.ate(`!!document.querySelector('.escolhas:not([hidden]) .placa')`)
      await dorme(800) // o cartão chega deslizando
      deepEqual(await encostam(j, '.ingresso', '.escolhas .placa, .escolhas kbd'), [])
      deepEqual(await j.ve(`[...document.querySelectorAll('.varal span, .varal b, .dados *')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent)`), [])
    })
  caso('no celular em pé, com a letra maior, a pergunta não sobe no cartão', { ...CELULAR, endereco: 'teste&tipo=situacao&id=churrasco&versao=1&quantos=9', guardado: { 'pref-letra': 'maior' } }, async (j) => {
    await j.ate(`!!document.querySelector('.escolhas:not([hidden]) .placa')`)
    await dorme(800)
    deepEqual(await encostam(j, '.ingresso', '.escolhas h2, .escolhas p, .escolhas .placa'), [])
  })
  caso('a letra maior vale dentro da partida', { endereco: 'teste&quantos=4', guardado: { 'pref-letra': 'maior' } }, async (j) => {
    await j.ate(`!!document.querySelector('.varal li')`)
    ok((await j.ve<number>(`parseFloat(getComputedStyle(document.querySelector('.varal li span')).fontSize)`)) > 20)
  })
  caso('no celular em pé, nove jogadores cabem em duas fileiras e dá para ler os nomes', { ...CELULAR, endereco: 'teste&quantos=9' }, async (j) => {
    await j.ate(`document.querySelectorAll('.varal li').length === 9`)
    equal(await j.ve(`new Set([...document.querySelectorAll('.varal li')].map((e) => e.offsetTop)).size`), 2)
    ok((await j.ve<number>(`parseFloat(getComputedStyle(document.querySelector('.varal li span')).fontSize)`)) >= 11)
  })
  caso('no celular em pé, o balão da plateia não tapa Zoar nem Ajudar', { ...CELULAR, endereco: 'teste&tipo=situacao&id=aumento&quantos=9' }, async (j) => {
    await j.ate(`document.querySelector('.grita')?.checkVisibility()`)
    const tapou = new Set<string>()
    let vistos = 0
    for (let i = 0; i < 24; i++) {
      vistos += await j.ve<number>(`document.querySelectorAll('.fala').length`)
      for (const par of await encostam(j, '.fala', '.grita')) tapou.add(par)
      await dorme(150)
    }
    ok(vistos > 0)
    deepEqual([...tapou], [])
  })
  caso('no celular em pé, Começar aparece na escolha sem rolar a tela', CELULAR, async (j) => {
    await j.ve(`document.querySelectorAll('#jogo button')[2].click()`)
    await j.ate(`document.querySelectorAll('.personagem').length === 12`)
    ok(await j.ve(`[...document.querySelectorAll('.pe button')].every((b) => b.getBoundingClientRect().bottom <= innerHeight)`))
  })
})
