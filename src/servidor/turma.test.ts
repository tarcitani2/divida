import { join } from 'node:path'
import { expect, test } from 'vitest'
import { criaAmigos } from './amigos.ts'
import { leConteudo } from './conteudo.ts'
import { leTurma } from './turma.ts'

const RAIZ = join(import.meta.dirname, '../..')

test('todo amigo da lista tem as quatro caras e o corpo na folha', () => {
  const { personagens, folha, imagem } = leTurma(RAIZ)
  expect(personagens).toHaveLength(9)
  for (const { id } of personagens) {
    expect(folha.corpos[id], id).toBeDefined()
    for (const cara of ['sorriso', 'riso', 'oh', 'triste']) expect(folha.frames[`${id}-${cara}`], `${id}-${cara}`).toBeDefined()
  }
  expect(Buffer.from(imagem, 'base64').subarray(8, 12).toString()).toBe('WEBP')
})
test('liberados, os amigos vêm na frente e os genéricos completam doze', () => {
  const [conteudo, turma] = [leConteudo(RAIZ), leTurma(RAIZ)]
  const genericos = conteudo.personagens.map((p) => p.id)
  const amigos = criaAmigos(conteudo, turma, false)
  expect(amigos.elenco()).toMatchObject({ turma: null, personagens: genericos.map((id) => ({ id })) })
  expect([amigos.libera(), amigos.libera()]).toEqual([true, false])
  expect(conteudo.personagens.map((p) => p.id)).toEqual([...turma.personagens.map((p) => p.id), ...genericos.slice(0, 3)])
  // partida salva pode citar um genérico que saiu da escolha
  expect(amigos.elenco().genericos).toHaveLength(12)
})
