// Testa o convidado num navegador de verdade: entrar, recarregar a página no meio do jogo e senha trocada. Rode com `npm run navegador`.
import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { abreJogo } from './robo.ts'

const CELULAR = { largura: 390, altura: 844, toque: true, endereco: '', sala: 'segredo', guardado: { 'abertura-vista': String(Date.now()) } }
const NA_PORTA = `document.querySelector('#jogo').dataset.tela === 'entrar' && !!document.querySelector('#jogo form')`
const NA_MESA = `document.querySelectorAll('.personagem').length === 12`

test('o celular que recarrega volta direto para a mesa; com a senha trocada, volta para a porta', { timeout: 50_000 }, async () => {
  const j = await abreJogo(CELULAR)
  try {
    await j.ate(NA_PORTA)
    await j.ve(`(() => { const [apelido, senha] = document.querySelectorAll('#jogo input'); apelido.value = 'Zé'; senha.value = 'segredo'; document.querySelector('#jogo form').requestSubmit() })()`)
    await j.ate(NA_MESA)
    await j.ve(`document.querySelectorAll('.personagem')[0].click()`)
    await j.ate(`document.querySelector('.personagem').ariaPressed === 'true'`)

    await j.recarrega()
    await j.ate(NA_MESA)
    equal(await j.ve(NA_PORTA), false)

    j.dono!.pede({ tipo: 'abrir', nome: 'Sala do teste', senha: 'outra' })
    await j.recarrega()
    await j.ate(NA_PORTA)
    ok(await j.ve(`document.querySelector('#recado').textContent.includes('Senha errada')`))
    deepEqual(j.erros, [])
  } finally {
    await j.fecha()
  }
})
