import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Pedido } from '../../src/contratos/mensagens.ts'
import { ligaServidor } from '../../src/servidor/servidor.ts'

const RAIZ = join(import.meta.dirname, '../..')
// o Edge vem com o Windows
const NAVEGADOR = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync)
const CODIGOS: Record<string, number> = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Enter: 13, Escape: 27, ' ': 32, Meta: 91, Alt: 18, AudioVolumeUp: 175 }

interface Resposta {
  id?: number
  method?: string
  params?: { exceptionDetails?: { exception?: { description?: string } }; type?: string; args?: { value?: unknown; description?: string }[] }
  result?: { result?: { value?: unknown } }
}
interface Aparelho {
  largura?: number
  altura?: number
  toque?: boolean
  /** "reduzir movimento" ligado no sistema */
  calmo?: boolean
  /** o que vai depois do #: por padrão, direto no menu */
  endereco?: string
  /** escolhas guardadas no aparelho, como `pref-letra` */
  guardado?: Record<string, string>
  /** senha de uma sala aberta por outro dono: o navegador chega como convidado */
  sala?: string
}

export const dorme = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms))

/** Abre o jogo já no menu, ou numa cena do modo teste, num navegador escondido e com dados só dele. */
export async function abreJogo({ largura = 1280, altura = 720, toque = false, calmo = false, endereco = 'direto', guardado = {}, sala }: Aparelho = {}) {
  if (!NAVEGADOR) throw new Error('Não achei o Edge nem o Chrome neste PC.')
  const pasta = mkdtempSync(join(tmpdir(), 'divida-navegador-'))
  const dados = join(pasta, 'dados')
  const servidor = await ligaServidor({ raiz: RAIZ, dados, portas: { particular: 0, aberta: 0 } })
  const dono = sala === undefined ? null : await abreSala(servidor.porta, sala)
  const programa = spawn(NAVEGADOR, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(pasta, 'perfil')}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const porta = await new Promise<string>((ok) => {
    let saida = ''
    programa.stderr.on('data', (d) => {
      const achou = (saida += d).match(/ws:\/\/[^:]+:(\d+)/)
      if (achou) ok(achou[1]!)
    })
  })
  const abas = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()) as { type: string; webSocketDebuggerUrl: string }[]
  const fio = new WebSocket(abas.find((a) => a.type === 'page')!.webSocketDebuggerUrl)
  await new Promise((ok) => (fio.onopen = ok))

  const erros: string[] = []
  const esperando = new Map<number, (r: Resposta) => void>()
  let numero = 0
  fio.onmessage = ({ data }) => {
    const r = JSON.parse(String(data)) as Resposta
    if (r.id) esperando.get(r.id)?.(r)
    else if (r.method === 'Runtime.exceptionThrown') erros.push(r.params?.exceptionDetails?.exception?.description ?? 'erro')
    else if (r.method === 'Runtime.consoleAPICalled' && r.params?.type === 'error') erros.push(r.params.args!.map((a) => a.value ?? a.description).join(' '))
  }
  const manda = (method: string, params = {}) =>
    new Promise<Resposta>((ok) => {
      esperando.set(++numero, ok)
      fio.send(JSON.stringify({ id: numero, method, params }))
    })
  /** Lê algo da página. */
  const ve = async <T>(expression: string) => (await manda('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value as T
  const ate = async (condicao: string) => {
    for (const limite = Date.now() + 20_000; !(await ve(condicao)); await dorme(30)) if (Date.now() > limite) throw new Error(`Não aconteceu: ${condicao}. Erros: ${erros.join(' ')}`)
  }
  const dedo = (type: string, pontos: [number, number][]) => manda('Input.dispatchTouchEvent', { type, touchPoints: pontos.map(([x, y]) => ({ x, y })) })

  await manda('Runtime.enable')
  await manda('Page.enable')
  await manda('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol === 'http:') Object.assign(localStorage, ${JSON.stringify(guardado)})` })
  await manda('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: toque })
  if (toque) await manda('Emulation.setTouchEmulationEnabled', { enabled: true })
  if (calmo) await manda('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await manda('Page.navigate', { url: `http://127.0.0.1:${dono ? servidor.portaAberta() : servidor.porta}/#${endereco}` })
  await ate(`!!document.querySelector('#jogo button')`)

  return {
    dados,
    erros,
    ve,
    ate,
    dono,
    recarrega: () => manda('Page.reload'),
    async tecla(key: string) {
      const qual = { key, windowsVirtualKeyCode: CODIGOS[key] ?? key.toUpperCase().charCodeAt(0) }
      await manda('Input.dispatchKeyEvent', { type: 'keyDown', ...qual, ...(key === 'Enter' ? { text: '\r' } : {}) })
      await manda('Input.dispatchKeyEvent', { type: 'keyUp', ...qual })
    },
    async desliza(dx: number, dy: number) {
      const [x, y] = [largura / 2, altura * 0.45]
      await dedo('touchStart', [[x, y]])
      await dedo('touchMove', [[x + dx, y + dy]])
      await dedo('touchEnd', [])
    },
    /** Encosta e solta no meio do elemento, mesmo que outro esteja na frente. */
    async toca(seletor: string) {
      const meio = await ve<[number, number]>(`(({ x, y, width, height }) => [x + width / 2, y + height / 2])(document.querySelector(${JSON.stringify(seletor)}).getBoundingClientRect())`)
      await dedo('touchStart', [meio])
      await dedo('touchEnd', [])
    },
    async foto() {
      const { result } = (await manda('Page.captureScreenshot')) as { result?: { data?: string } }
      return Buffer.from(result!.data!, 'base64')
    },
    async fecha() {
      const saiu = new Promise((ok) => programa.once('exit', ok))
      void manda('Browser.close') // o navegador pode sair antes de responder: quem avisa é a saída dele
      const teimoso = setTimeout(() => programa.kill(), 4000)
      await saiu
      clearTimeout(teimoso)
      dono?.fecha()
      servidor.desliga()
      rmSync(pasta, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
    },
  }
}

/** O dono da sala, sem tela: só o que ele pede ao servidor. */
async function abreSala(porta: number, senha: string) {
  const fio = new WebSocket(`ws://127.0.0.1:${porta}/ws`)
  await new Promise((ok) => (fio.onopen = ok))
  const pede = (p: Pedido) => fio.send(JSON.stringify(p))
  const aberta = new Promise<void>((ok) => (fio.onmessage = ({ data }) => (JSON.parse(String(data)) as { aberta?: unknown }).aberta && ok()))
  pede({ tipo: 'ola', chave: 'dono-de-mentira-do-teste', apelido: 'Dono', senha: '' })
  pede({ tipo: 'abrir', nome: 'Sala do teste', senha })
  await aberta
  return { pede, fecha: () => fio.close() }
}
