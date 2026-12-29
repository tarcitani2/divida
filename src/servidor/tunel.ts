import { spawn, type ChildProcess } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Aberta } from '../contratos/mensagens.ts'

// versão e resumo conferidos: outro arquivo no lugar não roda
const VERSAO = '2026.12.2'
const RESUMO = '6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264'
const URL_DO_PROGRAMA = `https://github.com/cloudflare/cloudflared/releases/download/${VERSAO}/cloudflared-windows-amd64.exe`
const CADA = 5000
const DESISTE = 15 * 60_000

const confere = (dados: Buffer) => createHash('sha256').update(dados).digest('hex') === RESUMO

async function programa(pasta: string) {
  const arquivo = join(pasta, `cloudflared-${VERSAO}.exe`)
  if (existsSync(arquivo) && confere(readFileSync(arquivo))) return arquivo
  const r = await fetch(URL_DO_PROGRAMA)
  if (!r.ok) throw new Error(`download respondeu ${r.status}`)
  const dados = Buffer.from(await r.arrayBuffer())
  if (!confere(dados)) throw new Error('o arquivo baixado não é o esperado')
  mkdirSync(pasta, { recursive: true })
  writeFileSync(`${arquivo}.novo`, dados)
  renameSync(`${arquivo}.novo`, arquivo)
  return arquivo
}

/**
 * Pede um endereço temporário na internet para a porta aberta.
 * O endereço leva minutos para existir: só vira `pronto` depois de este PC conseguir abri-lo.
 */
export function abreTunel({ pasta, porta, sala, aoMudar }: { pasta: string; porta: number; sala: string; aoMudar(l: Aberta['link']): void }) {
  let processo: ChildProcess | undefined
  let fechado = false
  const mata = () => void processo?.kill()
  process.once('exit', mata)

  const liga = async () => {
    const arquivo = await programa(pasta)
    if (fechado) return
    processo = spawn(arquivo, ['tunnel', '--url', `http://127.0.0.1:${porta}`, '--no-autoupdate'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] })
    const url = await new Promise<string>((ok, erro) => {
      processo!.once('error', erro).once('exit', (codigo) => erro(new Error(`cloudflared saiu com ${codigo}`)))
      processo!.stderr!.on('data', (d) => {
        const achou = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(String(d))
        if (achou) ok(achou[0])
      })
    })
    processo.once('exit', () => fechado || aoMudar({ estado: 'falhou' }))
    for (const fim = Date.now() + DESISTE; Date.now() < fim && !fechado; ) {
      await new Promise((ok) => setTimeout(ok, CADA))
      const texto = await fetch(`${url}/saude`, { signal: AbortSignal.timeout(CADA) }).then((r) => r.text(), () => '')
      if (texto === sala && !fechado) return aoMudar({ estado: 'pronto', url })
    }
    if (!fechado) throw new Error('o endereço não ficou pronto a tempo')
  }

  aoMudar({ estado: 'preparando' })
  liga().catch((erro) => {
    console.error(`Link da internet: ${erro}`)
    mata()
    if (!fechado) aoMudar({ estado: 'falhou' })
  })
  return () => {
    fechado = true
    process.off('exit', mata)
    mata()
  }
}
