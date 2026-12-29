// Procura peça de arte (ou som, com --som) por palavra. Mostra pouco de propósito: poupa leitura do catálogo.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const RAIZ = join(import.meta.dirname, '..', '..')
const limpa = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const som = process.argv.includes('--som')
const palavras = process.argv.slice(2).filter((a) => a !== '--som').map(limpa)
const itens = JSON.parse(readFileSync(join(RAIZ, som ? 'conteudo/som/eventos.json' : 'arte/catalogo.json'), 'utf8'))

if (!palavras.length) {
  console.log(`Uso: procura.mjs [--som] <palavras>. ${itens.length} itens. Grupos: ${[...new Set(itens.map((i) => i.grupo ?? i.canal))].join(', ')}`)
  process.exit()
}
const nota = (i) => {
  const forte = limpa([i.id, ...i.etiquetas, i.grupo ?? i.canal].join(' '))
  const fraco = limpa(i.desc)
  return palavras.reduce((n, p) => n + (forte.includes(p) ? 2 : fraco.includes(p) ? 1 : 0), 0)
}
const achados = itens.map((i) => [nota(i), i]).filter(([n]) => n).sort((a, b) => b[0] - a[0])
for (const [, i] of achados.slice(0, 12))
  console.log(`${i.id} (${i.grupo ?? i.canal}${i.tamanho ? ', ' + i.tamanho.join('×') : ''}${i.textoFixo ? ', tem texto' : ''}${i.estado ? ', ' + i.estado : ''}): ${i.desc}`)
if (!achados.length) console.log('Nada encontrado. Tente outra palavra antes de criar.')
else if (achados.length > 12) console.log(`... e mais ${achados.length - 12}. Use palavras mais específicas.`)
