import { dorme, type abreJogo } from '../robo.ts'

type Jogo = Awaited<ReturnType<typeof abreJogo>>
type Aparelho = NonNullable<Parameters<typeof abreJogo>[0]>

/** Um momento do jogo para medir. */
export interface Momento {
  nome: string
  aparelho?: Partial<Aparelho>
  /** só no toque, ou só onde há teclado */
  so?: 'toque' | 'teclado'
  chega(j: Jogo): Promise<unknown>
}
export const APARELHOS: Record<string, Aparelho> = {
  pc: { largura: 1280, altura: 720 },
  hd: { largura: 1920, altura: 1080 },
  pequeno: { largura: 1024, altura: 600 },
  largo: { largura: 2560, altura: 1080 },
  letra: { largura: 1280, altura: 720, guardado: { 'pref-letra': 'maior' } },
  pe: { largura: 390, altura: 844, toque: true },
  mini: { largura: 360, altura: 640, toque: true },
  deitado: { largura: 844, altura: 390, toque: true },
}

const CODIGO = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const a = (seletor: string) => `document.querySelector(${JSON.stringify(seletor)})?.checkVisibility()`
const botao = (texto: string) => `[...(document.querySelector('dialog[open]') ?? document).querySelectorAll('button')].find((b) => b.checkVisibility() && (b.ariaLabel || b.textContent).includes(${JSON.stringify(texto)}))`
const clica = async (j: Jogo, texto: string) => {
  await j.ate(`!!${botao(texto)}`)
  await j.ve(`${botao(texto)}.click()`)
}
const tela = (j: Jogo, id: string) => j.ate(`document.querySelector('#jogo').dataset.tela === '${id}' && !!document.querySelector('#jogo button')`)
const titulo = async (j: Jogo) => {
  await j.tecla('Escape')
  await j.ate(a('.convite'))
}
const local = async (j: Jogo, quantos: number) => {
  await clica(j, 'Jogar neste PC')
  await j.ate(`document.querySelectorAll('.personagem').length === 12`)
  await j.ve(`[...document.querySelectorAll('.personagem')].slice(0, ${quantos}).forEach((b) => b.click())`)
  await j.ate(`document.querySelectorAll('.personagem[aria-pressed=true]').length === ${quantos}`)
}
const sala = async (j: Jogo) => {
  await clica(j, 'Criar sala')
  await j.ve(`(() => { const [nome, , senha] = document.querySelectorAll('#jogo input'); nome.value = 'Dono da mesa'; senha.value = 'segredo'; document.querySelector('#jogo form').requestSubmit() })()`)
  await j.ate(`!!document.querySelector('.convite summary')`)
}
const teste = (pedido: string, quantos = 9): Partial<Aparelho> => ({ endereco: `teste&quantos=${quantos}${pedido}` })
/** O mapa abriu e quem joga já pode apertar: antes disso a tela ainda está chegando. */
const NA_VEZ = a('.roleta:enabled')
const ate = (seletor: string, folga = 500) => async (j: Jogo) => (await j.ate(a(seletor)), dorme(folga))

export const MOMENTOS: Momento[] = [
  { nome: 'titulo', chega: titulo },
  { nome: 'titulo-lampadas', so: 'teclado', chega: async (j) => { await titulo(j); for (const t of CODIGO.slice(0, 6)) await j.tecla(t) } },
  { nome: 'titulo-dedo', so: 'toque', chega: async (j) => { await titulo(j); for (const [x, y] of [[0, -90], [0, -90], [0, 90], [0, 90], [-90, 0], [90, 0], [-90, 0], [90, 0]] as const) await j.desliza(x, y) } },
  { nome: 'estreia', chega: async (j) => { await titulo(j); await j.ve(`for (const key of ${JSON.stringify(CODIGO)}) dispatchEvent(new KeyboardEvent('keydown', { key }))`); await j.ate(a('.estreia .botao')) } },
  { nome: 'menu', chega: (j) => tela(j, 'principal') },
  { nome: 'menu-com-partida', chega: async (j) => { await local(j, 2); await clica(j, 'Começar'); await j.ate(a('.varal li')); await j.ve(`document.querySelector('.abre-pausa').click()`); await clica(j, 'Voltar ao menu'); await tela(j, 'principal') } },
  { nome: 'configuracoes', chega: (j) => clica(j, 'Configurações') },
  { nome: 'criar', chega: (j) => clica(j, 'Criar sala') },
  { nome: 'procurar', chega: (j) => clica(j, 'Procurar sala') },
  { nome: 'entrar', aparelho: { sala: 'segredo' }, chega: (j) => tela(j, 'entrar') },
  { nome: 'fora', aparelho: { sala: 'segredo' }, chega: async (j) => { await tela(j, 'entrar'); await clica(j, 'Voltar'); await tela(j, 'fora') } },
  { nome: 'escolha', chega: async (j) => { await local(j, 0); await dorme(700) } },
  { nome: 'escolha-dois', chega: async (j) => { await local(j, 2); await dorme(700) } },
  { nome: 'escolha-sala', chega: sala },
  { nome: 'recado', chega: (j) => j.ve(`document.querySelector('#recado').textContent = 'A conexão caiu. Tentando de novo…'`) },
  { nome: 'ordem', chega: async (j) => { await local(j, 4); await clica(j, 'Começar'); await j.ate(`document.querySelectorAll('.cartaz li').length === 4`) } },
  { nome: 'partida', aparelho: teste(''), chega: ate('.roleta:enabled', 900) },
  { nome: 'partida-4', aparelho: teste('', 4), chega: ate('.roleta:enabled', 900) },
  { nome: 'partida-12', aparelho: teste('', 12), chega: ate('.roleta:enabled', 900) },
  { nome: 'bifurcacao', aparelho: teste('&tipo=ir&trecho=inicio'), chega: async (j) => { await j.ate(a('.roleta:enabled')); await j.ve(`document.querySelector('.roleta').click()`); await j.ate(a('.escolhas .placa')); await dorme(600) } },
  { nome: 'aposta', aparelho: teste('&tipo=situacao&id=churrasco&versao=1'), chega: ate('.escolhas .placa') },
  { nome: 'mista', aparelho: teste('&tipo=situacao&id=casamento'), chega: ate('.escolhas .placa') },
  { nome: 'cartaz-divida', aparelho: teste('&tipo=dinheiro&valor=-5000'), chega: ate('.cartaz', 200) },
  { nome: 'com-divida', aparelho: teste('&tipo=dinheiro&valor=-5000'), chega: async (j) => { await j.ate(`document.querySelector('.varal').textContent.includes('deve')`); await dorme(2600) } },
  { nome: 'votacao', aparelho: teste('&tipo=votacao', 4), chega: async (j) => { await j.ate(NA_VEZ); await dorme(2600) } },
  { nome: 'prazo', aparelho: teste('', 4), chega: async (j) => { await j.ate(NA_VEZ); await j.ve(`setInterval(() => { const p = document.querySelector('.prazo'); p.hidden = false; p.textContent = 'O jogo joga por Vermelho em 12 s.' }, 30)`); await dorme(200) } },
  { nome: 'pausa', aparelho: teste(''), chega: async (j) => { await j.ate(NA_VEZ); await j.ve(`document.querySelector('.abre-pausa').click()`) } },
  { nome: 'painel-de-teste', aparelho: teste(''), chega: async (j) => { await j.ate(NA_VEZ); await j.ve(`document.querySelector('.abre-teste').click()`) } },
  { nome: 'mapa-aberto', aparelho: teste(''), chega: async (j) => { await j.ate(NA_VEZ); await j.ve(`document.querySelector('.minimapa').click()`); await dorme(1600) } },
  { nome: 'palco-plateia', aparelho: teste('&tipo=situacao&id=fiado'), chega: ate('.grita', 1500) },
  { nome: 'palco-resultado', aparelho: teste('&tipo=situacao&id=fiado'), chega: ate('.fala.final') },
  { nome: 'palco-profissao', aparelho: teste('&tipo=profissao&id=cartorio'), chega: ate('.fala.final') },
  ...(['batata', 'onibus', 'racha'] as const).flatMap((qual): Momento[] => [
    { nome: `${qual}-explica`, aparelho: teste(`&tipo=minigame&qual=${qual}`), chega: ate('.cartela', 2600) },
    { nome: `${qual}-joga`, aparelho: teste(`&tipo=minigame&qual=${qual}`), chega: ate('.minigame[data-fase=joga] .aperta', 900) },
  ]),
  { nome: 'premios', aparelho: teste('&tipo=minigame&qual=racha'), chega: ate('.premios li') },
  ...(['batata', 'onibus', 'racha'] as const).map((qual): Momento => ({ nome: `${qual}-12`, aparelho: teste(`&tipo=minigame&qual=${qual}`, 12), chega: ate('.minigame[data-fase=joga] .aperta', 900) })),
  { nome: 'placar-final', aparelho: teste('&tipo=fim'), chega: async (j) => { await clica(j, 'Ver resultado'); await dorme(1500); await j.tecla('p'); await j.ate(a('.placar-final li')); await dorme(700) } },
  { nome: 'placar-final-12', aparelho: teste('&tipo=fim', 12), chega: async (j) => { await clica(j, 'Ver resultado'); await dorme(1500); await j.tecla('p'); await j.ate(a('.placar-final li')); await dorme(700) } },
  { nome: 'placar-final-4', aparelho: teste('&tipo=fim', 4), chega: async (j) => { await clica(j, 'Ver resultado'); await dorme(1500); await j.tecla('p'); await j.ate(a('.placar-final li')); await dorme(700) } },
]
