// Valida tamanho, respiro, alinhamento, centro, sobreposição e hierarquia de cada peça, em cada momento do jogo e cada tela.
// Uso: npm run espacamento -- [momento] [aparelho]. Fotos, medidas e resumo saem em dist/espacamento/.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { regua, type Medida } from './espaco/regua.ts'
import { APARELHOS, MOMENTOS, type Momento } from './espaco/telas.ts'
import { abreJogo, dorme } from './robo.ts'

const SAIDA = join(import.meta.dirname, '../../dist/espacamento')
const JUNTOS = 5
const [qual = '', onde = ''] = process.argv.slice(2)
mkdirSync(SAIDA, { recursive: true })

const fila = Object.entries(APARELHOS).flatMap(([aparelho, a]) =>
  MOMENTOS.filter((m) => m.nome.includes(qual) && aparelho.includes(onde) && (!m.so || (m.so === 'toque') === !!a.toque)).map((m) => ({ aparelho, a, m })),
)
const total = fila.length
const achados: string[] = []
let falhas = 0

async function mede(aparelho: string, a: (typeof APARELHOS)[string], m: Momento) {
  const rotulo = `${m.nome}@${aparelho}`
  const inicio = Date.now()
  const j = await abreJogo({ calmo: true, ...a, ...m.aparelho, guardado: { 'abertura-vista': String(Date.now()), 'pref-loading': 'nunca', ...a.guardado } })
  try {
    await m.chega(j)
    await dorme(400)
    const medida = await j.ve<Medida>(`(${regua})(${!!a.toque})`)
    writeFileSync(join(SAIDA, `${rotulo}.png`), await j.foto())
    writeFileSync(join(SAIDA, `${rotulo}.json`), JSON.stringify(medida, null, 1))
    if (process.env.TEMPO) console.log(rotulo, medida.desvios.length, `${((Date.now() - inicio) / 1000).toFixed(1)} s`)
    for (const d of medida.desvios) achados.push(`${rotulo} | ${d.regra} | ${d.onde} | ${d.medido}`)
  } catch (erro) {
    falhas++
    console.error(`${rotulo}: ${erro instanceof Error ? erro.message : erro}`)
  } finally {
    await j.fecha()
  }
}
await Promise.all(Array.from({ length: JUNTOS }, async () => {
  for (let x = fila.shift(); x; x = fila.shift()) await mede(x.aparelho, x.a, x.m)
}))
achados.sort()
writeFileSync(join(SAIDA, 'achados.txt'), achados.join('\n'))
console.log(`${total} telas medidas, ${falhas} sem medir, ${achados.length} desvios. Ver dist/espacamento/achados.txt`)
if (falhas || achados.length) process.exitCode = 1
