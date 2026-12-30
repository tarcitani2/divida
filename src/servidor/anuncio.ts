import { createSocket } from 'node:dgram'
import { networkInterfaces } from 'node:os'
import { PORTA_DO_ANUNCIO, PROTOCOLO, type Anuncio } from '../contratos/mensagens.ts'

const placas = () =>
  Object.values(networkInterfaces())
    .flatMap((l) => l ?? [])
    .filter((i) => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.'))

/** Endereços deste PC na rede de casa e nas redes virtuais. */
export const enderecosDaRede = () => placas().map((i) => i.address)

/** Endereço de todos em cada rede: rede virtual nem sempre repassa o geral, 255.255.255.255. */
const paraTodos = () => [
  '255.255.255.255',
  ...placas().map(({ address, netmask }) => {
    const mascara = netmask.split('.').map(Number)
    return address.split('.').map((n, i) => Number(n) | (~mascara[i]! & 255)).join('.')
  }),
]

/** Conta na rede, de tempos em tempos, que a sala existe. Devolve como parar. */
export function anuncia(
  resumo: () => Omit<Anuncio, 'jogo' | 'protocolo'>,
  { porta = PORTA_DO_ANUNCIO, cada = 2000, destinos }: { porta?: number; cada?: number; destinos?: string[] } = {},
) {
  const s = createSocket('udp4')
  s.on('error', (erro) => console.error(`Anúncio da sala: ${erro.message}`))
  const manda = () => {
    const pacote = JSON.stringify({ jogo: 'divida', protocolo: PROTOCOLO, ...resumo() } satisfies Anuncio)
    // placa sem rede recusa o envio; as outras seguem
    for (const d of destinos ?? paraTodos()) s.send(pacote, porta, d, () => {})
  }
  let relogio: NodeJS.Timeout | undefined
  s.bind(() => {
    s.setBroadcast(true)
    manda()
    relogio = setInterval(manda, cada)
  })
  return () => {
    clearInterval(relogio)
    s.close()
  }
}
