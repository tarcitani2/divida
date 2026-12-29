import { createSocket } from 'node:dgram'
import { Anuncio, PORTA_DO_ANUNCIO } from '../contratos/mensagens.ts'
import type { SalaAchada } from '../contratos/ponte.ts'

const MAXIMO = 50

/** Ouve os anúncios da rede e avisa quando a lista muda. Devolve como parar. */
export function procuraSalas(aoMudar: (salas: SalaAchada[]) => void, { porta = PORTA_DO_ANUNCIO, some = 6000 } = {}) {
  const vistas = new Map<string, { sala: SalaAchada; visto: number }>()
  let antes = '[]'
  const conta = () => {
    const lista = [...vistas.values()].map((v) => v.sala)
    const agora = JSON.stringify(lista)
    if (agora !== antes) aoMudar(lista)
    antes = agora
  }
  const s = createSocket({ type: 'udp4', reuseAddr: true })
  s.on('error', (erro) => console.error(`Procurar sala: ${erro.message}`))
  s.on('message', (pacote, { address }) => {
    const a = leAnuncio(String(pacote))
    if (!a || (!vistas.has(a.sala) && vistas.size >= MAXIMO)) return
    // a mesma sala chega por mais de uma placa de rede: fica o primeiro endereço
    const endereco = vistas.get(a.sala)?.sala.endereco ?? `${address}:${a.porta}`
    vistas.set(a.sala, { sala: { ...a, endereco }, visto: Date.now() })
    conta()
  })
  s.bind(porta)
  const relogio = setInterval(() => {
    for (const [id, v] of vistas) if (Date.now() - v.visto > some) vistas.delete(id)
    conta()
  }, Math.min(1000, some))
  return () => {
    clearInterval(relogio)
    s.close()
  }
}

function leAnuncio(texto: string) {
  try {
    return Anuncio.parse(JSON.parse(texto))
  } catch {
    return null
  }
}
