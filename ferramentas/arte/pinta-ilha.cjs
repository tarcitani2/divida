// Pinta a ilha a partir de conteudo/mapa.json e grava em arte/folhas/. Rode sempre que o mapa, as peças de mapa ou a oficina mudarem.
// Uso: npm run pinta
const { app, BrowserWindow } = require('electron')
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')

// página local e nossa: precisa ler as imagens da biblioteca
process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true'
const RAIZ = join(__dirname, '..', '..')
const SAIDA = join(RAIZ, 'arte', 'folhas')
const le = (p) => JSON.parse(readFileSync(join(RAIZ, p), 'utf8'))
const grava = (nome, url) => writeFileSync(join(SAIDA, nome), Buffer.from(url.split(',')[1], 'base64'))
const curto = (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)

app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false, webPreferences: { webSecurity: false } })
  w.webContents.on('console-message', (e) => console.log(e.message))
  await w.loadFile(join(__dirname, 'ilha', 'oficina.html'))
  const r = await w.webContents.executeJavaScript(`pinta(${JSON.stringify(le('conteudo/mapa.json'))}, ${JSON.stringify(le('arte/catalogo.json'))})`)
  mkdirSync(SAIDA, { recursive: true })
  r.chao.forEach((url, i) => grava(`chao-${i}.webp`, url))
  grava('mapa.webp', r.folha.imagem)
  writeFileSync(join(SAIDA, 'mapa.json'), JSON.stringify(r.folha.dados, curto))
  writeFileSync(join(SAIDA, 'ilha.json'), JSON.stringify(r.ilha, curto))
  console.log(`Ilha pintada: ${r.ilha.area.slice(2).join(' × ')}, ${r.ilha.itens.length} enfeites, ${Object.keys(r.folha.dados.frames).length} peças na folha.`)
  app.exit()
}).catch((erro) => { console.error(erro); app.exit(1) })
