// Confere se arte, cenários, situações e sons citam coisas que existem.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const RAIZ = join(import.meta.dirname, '..')
const le = (p) => JSON.parse(readFileSync(join(RAIZ, p), 'utf8'))
const pasta = (p) => readdirSync(join(RAIZ, p)).filter((n) => n.endsWith('.json')).map((n) => [`${p}/${n}`, le(`${p}/${n}`)])
const erros = []
const exige = (ok, texto) => ok || erros.push(texto)
const unicos = (lista, nome) => {
  const ids = new Set()
  for (const { id } of lista) exige(!ids.has(id), `${nome}: id repetido "${id}"`), ids.add(id)
  return ids
}

const arte = le('arte/catalogo.json')
const pecas = unicos(arte, 'arte')
// peça com várias versões também atende por id-1, id-2…
for (const p of arte) if (p.arquivos.length > 1) p.arquivos.forEach((_, i) => pecas.add(`${p.id}-${i + 1}`))
const registrados = new Set(arte.flatMap((p) => p.arquivos))
for (const p of arte) for (const a of p.arquivos) exige(existsSync(join(RAIZ, 'arte', a)), `arte "${p.id}": falta ${a}`)
for (const g of readdirSync(join(RAIZ, 'arte/biblioteca')))
  for (const a of readdirSync(join(RAIZ, 'arte/biblioteca', g)))
    exige(registrados.has(`biblioteca/${g}/${a}`), `arquivo fora do catálogo: biblioteca/${g}/${a}`)

const lista = (doc) => new Set([...readFileSync(join(RAIZ, doc), 'utf8').matchAll(/`([a-z-]+)`/g)].map((m) => m[1]))
const poses = lista('docs/animacao/poses.md')
const movimentos = lista('docs/animacao/movimentos.md')

const cenarios = pasta('conteudo/cenarios')
const idsCenario = unicos(cenarios.map(([, c]) => c), 'cenários')
for (const [arq, c] of cenarios) for (const k of c.camadas) exige(pecas.has(k.peca), `${arq}: peça "${k.peca}" não existe`)

const eventos = le('conteudo/som/eventos.json')
const sons = unicos(eventos, 'sons')
const comLicenca = new Set(le('conteudo/som/creditos.json').map((c) => c.arquivo))
const arquivos = ['musica', 'efeitos', 'vozes'].flatMap((d) => readdirSync(join(RAIZ, 'som', d)).filter((n) => !n.startsWith('.')).map((n) => `${d}/${n}`))
for (const a of arquivos) {
  exige(comLicenca.has(a), `som sem licença anotada: ${a}`)
  exige(eventos.some((e) => a.split('/')[1].startsWith(e.id)), `som sem evento: ${a}`)
}
for (const e of eventos) if (e.estado === 'pronto') exige(arquivos.some((a) => a.split('/')[1].startsWith(e.id)), `som "${e.id}" diz pronto, mas não há arquivo`)

const situacoes = pasta('conteudo/situacoes')
unicos(situacoes.map(([, s]) => s), 'situações')
for (const [arq, s] of situacoes) {
  const m = s.montagem
  if (!m) { exige(s.cena, `${arq}: sem montagem e sem cena`); continue }
  exige(idsCenario.has(m.cenario), `${arq}: cenário "${m.cenario}" não existe`)
  for (const o of m.objetos) {
    for (const p of [o.peca, o.depois, ...(o.rodas ?? []).map((r) => r.peca)]) exige(!p || pecas.has(p), `${arq}: peça "${p}" não existe`)
    exige(!o.movimento || movimentos.has(o.movimento), `${arq}: movimento "${o.movimento}" não existe`)
  }
  for (const p of Object.values(m.ator).filter((v) => typeof v === 'string')) exige(poses.has(p), `${arq}: pose "${p}" não existe`)
  for (const p of Object.values(m.som ?? {})) exige(sons.has(p), `${arq}: som "${p}" não existe`)
}

const profissoes = pasta('conteudo/profissoes')
const oficios = unicos(profissoes.map(([, p]) => p), 'profissões')
exige(oficios.size >= 12, 'profissões: precisa de 12, porque ninguém repete')
for (const [arq, p] of profissoes) {
  exige(pecas.has(p.objeto), `${arq}: peça "${p.objeto}" não existe`)
  exige(idsCenario.has(p.cenario), `${arq}: cenário "${p.cenario}" não existe`)
  exige(situacoes.some(([, s]) => s.profissoes?.includes(p.id)), `${arq}: sem azar de ofício em conteudo/situacoes`)
}
for (const [arq, s] of situacoes) for (const p of s.profissoes ?? []) exige(oficios.has(p), `${arq}: profissão "${p}" não existe`)

const mapa = le('conteudo/mapa.json')
const TIPOS = ['sorte', 'aposta', 'mista', 'reviravolta', 'pagamento', 'profissao', 'minigame']
const trechos = unicos(mapa.trechos, 'mapa')
exige(trechos.has(mapa.largada), `mapa: largada "${mapa.largada}" não existe`)
exige(mapa.trechos.filter((t) => !t.segue.length).length === 1, 'mapa: precisa de um único fim')
for (const t of mapa.trechos) {
  for (const s of t.segue) exige(trechos.has(s), `mapa: "${t.id}" segue para "${s}", que não existe`)
  for (const c of t.casas) exige(TIPOS.includes(c), `mapa: tipo de casa "${c}" não existe`)
}
exige(unicos(le('conteudo/personagens.json'), 'personagens').size >= 12, 'personagens: precisa de 12 genéricos')

const faltam = eventos.filter((e) => e.estado === 'falta').length
console.log(`${arte.length} peças, ${cenarios.length} cenários, ${situacoes.length} situações, ${eventos.length} sons (${faltam} por fazer).`)
if (erros.length) { console.error(erros.join('\n')); process.exit(1) }
console.log('Tudo certo.')
