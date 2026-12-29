import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import type { Conteudo } from '../contratos/conteudo.ts'
import { Partida } from '../contratos/partida.ts'

/** Aumente quando o arquivo salvo mudar de forma incompatível. */
const FORMATO = 2
const Salvo = z.object({
  partida: Partida,
  /** de quem é cada personagem; a chave vai embaralhada */
  lugares: z.record(z.string(), z.object({ chave: z.string(), apelido: z.string() })).default({}),
})
export type Salvo = z.infer<typeof Salvo>
// o formato 1 não tinha donos: lugares ficam vagos
const Arquivo = Salvo.extend({ formato: z.literal([1, FORMATO]) })

export interface Guarda {
  salva: Salvo | null
  alerta: string | null
  grava(s: Salvo): void
}

/** Abre a partida salva. Se não souber ler, renomeia o arquivo e avisa; nunca apaga. */
export function abreGuarda(pasta: string, c: Conteudo): Guarda {
  mkdirSync(pasta, { recursive: true })
  const arquivo = join(pasta, 'partida.json')
  const grava = (salvo: Salvo) => {
    // troca só no fim: se a luz cair no meio, a gravação anterior continua inteira
    writeFileSync(`${arquivo}.novo`, JSON.stringify({ formato: FORMATO, ...salvo }))
    renameSync(`${arquivo}.novo`, arquivo)
  }
  if (!existsSync(arquivo)) return { salva: null, alerta: null, grava }
  try {
    const { partida, lugares } = Arquivo.parse(JSON.parse(readFileSync(arquivo, 'utf8')))
    confereConteudo(partida, c)
    return { salva: { partida, lugares }, alerta: null, grava }
  } catch (erro) {
    const nome = `partida-nao-lida-${Date.now()}.json`
    renameSync(arquivo, join(pasta, nome))
    console.error(`Partida salva não pôde ser lida: ${erro}`)
    return { salva: null, alerta: `Esta versão não consegue abrir a partida salva. Ela foi guardada como ${nome}.`, grava }
  }
}

/** O mapa e a lista de situações podem ter mudado desde que a partida foi salva. */
function confereConteudo(p: Partida, c: Conteudo) {
  for (const { posicao } of p.jogadores) {
    const trecho = c.mapa.trechos.find((t) => t.id === posicao.trecho)
    if (!trecho || posicao.casa >= trecho.casas.length) throw new Error(`casa ${posicao.trecho} ${posicao.casa} não existe`)
  }
  for (const id of p.baralho) if (!c.situacoes.some((s) => s.id === id)) throw new Error(`situação ${id} não existe`)
}
