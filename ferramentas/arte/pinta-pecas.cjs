// Pinta as peças de ferramentas/arte/pecas/, grava em arte/biblioteca/ e atualiza o catálogo.
// Uso: npm run pinta (que depois monta as folhas).
const { app, BrowserWindow } = require('electron')
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { dirname, join } = require('node:path')

process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true'
const ARTE = join(__dirname, '..', '..', 'arte')
const CATALOGO = join(ARTE, 'catalogo.json')

app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false, webPreferences: { webSecurity: false } })
  w.webContents.on('console-message', (e) => console.log(e.message))
  await w.loadFile(join(__dirname, 'pecas', 'oficina.html'))
  const feitas = await w.webContents.executeJavaScript('pinta()')
  for (const { linha, imagem } of feitas) {
    const arquivo = join(ARTE, linha.arquivos[0])
    mkdirSync(dirname(arquivo), { recursive: true })
    writeFileSync(arquivo, Buffer.from(imagem.split(',')[1], 'base64'))
  }
  // as desenhadas à mão ficam como estão; as pintadas entram de novo
  const linhas = [...JSON.parse(readFileSync(CATALOGO, 'utf8')).filter((p) => !p.pintada), ...feitas.map((f) => f.linha)]
  const escreve = (p) => '  {' + Object.entries(p).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v).replace(/,(?=["\d-])/g, ', ')}`).join(', ') + '}'
  writeFileSync(CATALOGO, `[\n${linhas.map(escreve).join(',\n')}\n]\n`)
  console.log(`${feitas.length} peças pintadas.`)
  app.exit()
}).catch((erro) => { console.error(erro); app.exit(1) })
