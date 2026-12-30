import { Spritesheet, Texture } from 'pixi.js'
import genericos from '../../../arte/folhas/bonecos.json' with { type: 'json' }
import imagemGenerica from '../../../arte/folhas/bonecos.webp'
import type { Aviso } from '../../contratos/mensagens.ts'
import type { Personagem } from '../../contratos/conteudo.ts'
import type { Cara, Corpo, Folha } from '../../contratos/turma.ts'
import { abreImagem } from '../nucleo/arte.ts'

type Elenco = Extract<Aviso, { tipo: 'elenco' }>
interface Origem {
  folha: Folha
  url: string
  pecas?: Promise<Spritesheet>
}

const generica: Origem = { folha: genericos as unknown as Folha, url: imagemGenerica }
let amigos: Origem | null = null
let personagens: Personagem[] = []
let genericosTodos: Personagem[] = []

/** O servidor contou quem pode jogar. Os amigos chegam junto, com a folha deles. */
export function usaElenco(e: Elenco) {
  personagens = e.personagens
  genericosTodos = e.genericos
  amigos = e.turma && { folha: e.turma.folha, url: `data:image/webp;base64,${e.turma.imagem}` }
}
export const elenco = () => personagens
/** Vazio enquanto ninguém fez o código secreto. */
export const osAmigos = () => personagens.filter((p) => amigos?.folha.corpos[p.id]).map((p) => p.id)
/** Partida salva antes do código pode ter um genérico que saiu da escolha: ele continua com nome e cor. */
const todos = () => [...personagens, ...genericosTodos]
export const nomeDe = (id: string) => todos().find((p) => p.id === id)?.nome ?? id
export const corDe = (id: string) => todos().find((p) => p.id === id)?.cor ?? '#7d8492'
export const ordemDe = (id: string) => Math.max(0, todos().findIndex((p) => p.id === id))

// partida salva pode citar um amigo num PC sem o código: entra um genérico no lugar
const RESERVA = 'cinza'
const origemDe = (id: string): [origem: Origem, id: string] =>
  amigos?.folha.corpos[id] ? [amigos, id] : generica.folha.corpos[id] ? [generica, id] : [generica, RESERVA]

export const corpoDe = (id: string): Corpo => {
  const [{ folha }, qual] = origemDe(id)
  return folha.corpos[qual]!
}
/** Recorte de uma cara na imagem, para desenhar fora do PixiJS. */
export const recorteDe = (id: string, cara: Cara) => {
  const [{ folha, url }, qual] = origemDe(id)
  return { url, busto: folha.corpos[qual]!.busto, ...folha.frames[`${qual}-${cara}`]! }
}

const abre = (o: Origem) =>
  (o.pecas ??= abreImagem(o.url).then(async (imagem) => {
    const f: Spritesheet = new Spritesheet(Texture.from(imagem), o.folha)
    await f.parse()
    return f
  }))

/** Carrega o que esses personagens usam e devolve como pegar a textura de cada cara. */
export async function vestuario(ids: string[]) {
  const pecas = new Map<string, Spritesheet>()
  for (const id of ids) pecas.set(id, await abre(origemDe(id)[0]))
  return (id: string, cara: Cara): Texture => pecas.get(id)!.textures[`${origemDe(id)[1]}-${cara}`]!
}
