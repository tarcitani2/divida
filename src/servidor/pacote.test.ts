import { expect, test } from 'vitest'
import type { Turma } from '../contratos/turma.ts'
import { abrePacote, fechaPacote } from './pacote.ts'

const turma: Turma = {
  personagens: [{ id: 'fulano', nome: 'Fulano', cor: '#112233' }],
  folha: { frames: {}, meta: { image: '', scale: '1', size: { w: 1, h: 1 } }, corpos: {} },
  imagem: 'AAAA',
  situacoes: [],
}
const SENHA = 'cinco palavras soltas de teste'

test('abre com a mesma senha, sem ligar para maiúscula nem espaço sobrando', async () => {
  const pacote = await fechaPacote(turma, SENHA)
  expect(await abrePacote(pacote, SENHA)).toEqual(turma)
  expect(await abrePacote(pacote, `  Cinco  palavras soltas de TESTE `)).toEqual(turma)
})
test('nada do conteúdo aparece no arquivo, e dois pacotes iguais saem diferentes', async () => {
  const [a, b] = await Promise.all([fechaPacote(turma, SENHA), fechaPacote(turma, SENHA)])
  expect(a.toString('latin1')).not.toMatch(/fulano/i)
  expect(a.equals(b)).toBe(false)
})
test('senha errada ou arquivo mexido não abre', async () => {
  const pacote = await fechaPacote(turma, SENHA)
  expect(await abrePacote(pacote, 'outra senha qualquer')).toBeNull()
  const mexido = Buffer.from(pacote)
  mexido[mexido.length - 1]! ^= 1
  expect(await abrePacote(mexido, SENHA)).toBeNull()
  expect(await abrePacote(Buffer.from('lixo'), SENHA)).toBeNull()
})
test('senha certa num pacote de outra versão não leva a culpa', async () => {
  const velho = await fechaPacote({ ...turma, folha: undefined } as unknown as Turma, SENHA)
  await expect(abrePacote(velho, SENHA)).rejects.toThrow('outra versão')
})
