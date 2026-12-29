import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'
import { gunzipSync, gzipSync } from 'node:zlib'
import { Turma } from '../contratos/turma.ts'

// arquivo: marca, sal, vetor, selo e o conteúdo cifrado
const MARCA = Buffer.from('DIVIDA1')
const [SAL, VETOR, SELO] = [16, 12, 16]
// caro de propósito: quem baixar o instalador pode tentar adivinhar a senha com calma
const CUSTO = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 2 ** 20 }

const tira = promisify<string, Buffer, number, typeof CUSTO, Buffer>(scrypt)
const chaveDe = (senha: string, sal: Buffer) => tira(senha.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' '), sal, 32, CUSTO)

export async function fechaPacote(turma: Turma, senha: string): Promise<Buffer> {
  const [sal, vetor] = [randomBytes(SAL), randomBytes(VETOR)]
  const cifra = createCipheriv('aes-256-gcm', await chaveDe(senha, sal), vetor)
  const corpo = Buffer.concat([cifra.update(gzipSync(JSON.stringify(turma))), cifra.final()])
  return Buffer.concat([MARCA, sal, vetor, cifra.getAuthTag(), corpo])
}

/** Nulo se a senha não for essa ou se o arquivo não estiver inteiro. Abriu, mas o formato é outro? Lança erro. */
export async function abrePacote(pacote: Buffer, senha: string): Promise<Turma | null> {
  let i = MARCA.length
  const pega = (n: number) => pacote.subarray(i, (i += n))
  const [sal, vetor, selo] = [pega(SAL), pega(VETOR), pega(SELO)]
  if (!pacote.subarray(0, MARCA.length).equals(MARCA) || selo.length < SELO) return null
  let dentro: unknown
  try {
    const decifra = createDecipheriv('aes-256-gcm', await chaveDe(senha, sal), vetor).setAuthTag(selo)
    const corpo = Buffer.concat([decifra.update(pacote.subarray(i)), decifra.final()])
    dentro = JSON.parse(gunzipSync(corpo).toString('utf8'))
  } catch {
    return null
  }
  const turma = Turma.safeParse(dentro)
  if (!turma.success) throw new Error('O pacote da turma é de outra versão do jogo. Peça o instalador novo.')
  return turma.data
}
