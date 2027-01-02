/** Um desvio medido na tela: que regra, em que peças, quanto deu e quanto podia. */
export interface Desvio {
  regra: string
  onde: string
  medido: string
}
export interface Medida {
  desvios: Desvio[]
  /** tamanho de letra em pixels, e quem usa: para julgar a hierarquia */
  letras: Record<string, string[]>
  /** toda peça à vista: caminho, x, y, largura, altura */
  pecas: [string, number, number, number, number][]
}

/** Roda dentro da página, como texto: não pode usar nada de fora. Mede o que está à vista e acusa o que foge das regras. */
export function regua(toque: boolean): Medida {
  for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().endTime !== Infinity) a.finish()
  const [W, H] = [innerWidth, innerHeight]
  const desvios: Desvio[] = []
  const acusa = (regra: string, onde: string, medido: string) => desvios.push({ regra, onde, medido })
  const palco = document.querySelector('dialog[open]') ?? document.querySelector('.estreia') ?? document.body
  const visto = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 1
  const inteiro = '.botao, .titulo, .marca' // letra por letra: conta como uma peça só
  const fala = (e: Element) => (e.ariaLabel || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28)
  const nome = (e: Element) => `${e.tagName.toLowerCase()}${[...e.classList].slice(0, 2).map((c) => `.${c}`).join('')}${fala(e) ? ` "${fala(e)}"` : ''}`
  const caixaDe = (e: Element) => e.getBoundingClientRect()
  const n = (v: number) => String(Math.round(v * 10) / 10)
  const todos = [...palco.querySelectorAll<HTMLElement>('*')].filter((e) => !(e instanceof SVGElement) && visto(e) && !e.parentElement?.closest(inteiro) && !e.closest('#voo, #carregando, .focinho'))
  const temTexto = (e: Element): boolean => e.matches(inteiro) || [...e.childNodes].some((f) => f.nodeType === 3 && f.textContent!.trim())
  const pena = document.createElement('canvas').getContext('2d')!
  /** O texto de verdade: sem o respiro da caixa e sem a folga que a fonte deixa acima e abaixo das letras. */
  const tinta = (e: Element) => {
    const soltas = e.matches(inteiro) ? [...e.querySelectorAll('b')].filter(visto).map((b) => b.getBoundingClientRect()) : []
    if (soltas.length) {
      const [x, y] = [Math.min(...soltas.map((b) => b.left)), Math.min(...soltas.map((b) => b.top))]
      return new DOMRect(x, y, Math.max(...soltas.map((b) => b.right)) - x, Math.max(...soltas.map((b) => b.bottom)) - y)
    }
    const faixa = document.createRange()
    faixa.selectNodeContents(e)
    const r = faixa.getBoundingClientRect()
    const c = getComputedStyle(e)
    pena.font = `${c.fontSize} ${c.fontFamily}`
    const m = pena.measureText(e.textContent || ' ')
    const k = r.width / (faixa.getClientRects().length > 1 ? r.width : (e as HTMLElement).offsetWidth || r.width) // peça ampliada pela vez
    const cima = Math.max(0, m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) * Math.min(1.2, Math.max(1, k))
    const baixo = Math.max(0, m.fontBoundingBoxDescent - m.actualBoundingBoxDescent)
    return new DOMRect(r.x, r.y + cima, r.width, Math.max(1, r.height - cima - baixo))
  }
  const textos = todos.filter(temTexto)
  const estilo = new Map(todos.map((e) => [e, getComputedStyle(e)]))
  const pintada = (e: HTMLElement) => {
    const c = estilo.get(e)!
    return !/rgba?\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || parseFloat(c.borderTopWidth) > 1
  }
  const caixas = todos.filter((e) => pintada(e) && caixaDe(e).width < W * 0.96)
  const rola = (e: Element | null): boolean => !!e && ((/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) || rola(e.parentElement))

  // letra: miúda, cortada, fora da tela
  const letras: Medida['letras'] = {}
  for (const e of textos) {
    const px = parseFloat(estilo.get(e)!.fontSize)
    ;(letras[px.toFixed(1)] ??= []).push(nome(e))
    if (px < 11) acusa('letra miúda', nome(e), `${n(px)} px, mínimo 11`)
    if (e.scrollWidth > e.clientWidth + 1 && /hidden|clip/.test(estilo.get(e)!.overflowX)) acusa('texto cortado', nome(e), `precisa de ${e.scrollWidth}, tem ${e.clientWidth}`)
    const r = tinta(e)
    if (r.left < -1 || r.right > W + 1 || ((r.top < -1 || r.bottom > H + 1) && !rola(e))) acusa('fora da tela', nome(e), [r.left, r.top, r.right, r.bottom].map(n).join(' '))
    else if (!rola(e) && Math.min(r.left, r.top, W - r.right, H - r.bottom) < 6) acusa('rente à beira', nome(e), `${n(Math.min(r.left, r.top, W - r.right, H - r.bottom))} px, mínimo 6`)
  }

  // uma peça em cima da outra
  const parentes = (a: Element, b: Element): boolean => a.contains(b) || b.contains(a)
  const folhas: HTMLElement[] = [...textos, ...todos.filter((e): boolean => e.matches('.retrato, input, select') && !temTexto(e))]
  const cruza = (a: DOMRect, b: DOMRect) => [Math.min(a.right, b.right) - Math.max(a.left, b.left), Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)] as const
  const par = (a: Element, b: Element, ra: DOMRect, rb: DOMRect) => {
    const [x, y] = cruza(ra, rb)
    if (x > 3 && y > 3) acusa('sobreposição', `${nome(a)} × ${nome(b)}`, `${n(x)} × ${n(y)} px`)
  }
  folhas.forEach((a, i) => folhas.slice(i + 1).forEach((b) => {
    if (!parentes(a, b) && !(a.closest('li') && a.closest('li') === b.closest('li') && (a.matches('.retrato') || b.matches('.retrato')))) par(a, b, temTexto(a) ? tinta(a) : caixaDe(a), temTexto(b) ? tinta(b) : caixaDe(b))
  }))
  for (const c of caixas) for (const f of folhas) if (!parentes(c, f) && !caixas.includes(f) && !(c.closest('li, button') && c.closest('li, button') === f.closest('li, button'))) par(c, f, caixaDe(c), temTexto(f) ? tinta(f) : caixaDe(f))
  caixas.forEach((a, i) => caixas.slice(i + 1).forEach((b) => !parentes(a, b) && !(a.closest('li, button') && a.closest('li, button') === b.closest('li, button')) && par(a, b, caixaDe(a), caixaDe(b))))

  // miolo: o que está dentro da caixa fica no meio dela
  for (const c of caixas) {
    const dentro = textos.filter((t) => c.contains(t) && !(t.matches('kbd') && estilo.get(t)!.position === 'absolute'))
    const centrado = c.matches('button') || estilo.get(c)!.textAlign === 'center'
    if (!dentro.length || rola(c)) continue
    const r = caixaDe(c)
    const q = dentro.map(tinta)
    const [e, d, t, b] = [Math.min(...q.map((x) => x.left)) - r.left, r.right - Math.max(...q.map((x) => x.right)), Math.min(...q.map((x) => x.top)) - r.top, r.bottom - Math.max(...q.map((x) => x.bottom))]
    if (centrado && Math.abs(e - d) > 3) acusa('miolo torto', nome(c), `esquerda ${n(e)}, direita ${n(d)}`)
    if (centrado && c.matches('button') && Math.abs(t - b) > Math.max(4, r.height * 0.12)) acusa('miolo torto', nome(c), `em cima ${n(t)}, embaixo ${n(b)}`)
    if (Math.min(e, d) < 4) acusa('sem respiro', nome(c), `${n(Math.min(e, d))} px do texto à borda, mínimo 4`)
  }

  // fileiras: vão igual, altura igual, conteúdo no meio, começo alinhado
  for (const p of todos) {
    const filhos = ([...p.children] as HTMLElement[]).filter((f) => todos.includes(f) && !/absolute|fixed/.test(estilo.get(f)!.position))
    if (filhos.length < 2 || p.closest('button')) continue
    const fileiras: HTMLElement[][] = []
    for (const f of filhos) {
      const meio = f.offsetTop + f.offsetHeight / 2
      const ultima = fileiras.at(-1)
      if (ultima && Math.abs(ultima[0]!.offsetTop + ultima[0]!.offsetHeight / 2 - meio) < f.offsetHeight / 2) ultima.push(f)
      else fileiras.push([f])
    }
    const linha = (lista: number[]) => Math.max(...lista) - Math.min(...lista)
    for (const f of fileiras) {
      if (f.length > 2) {
        const vaos = f.slice(1).map((x, i) => x.offsetLeft - f[i]!.offsetLeft - f[i]!.offsetWidth)
        if (linha(vaos) > 2) acusa('vão desigual', `${nome(p)} → ${f.length} na fileira`, vaos.map(n).join(', '))
      }
      const iguais = f.filter((x) => x.className === f[0]!.className && x.tagName === f[0]!.tagName)
      if (iguais.length > 1 && linha(iguais.map((x) => x.offsetHeight)) > 2) acusa('altura desigual', `${nome(p)} → ${iguais.length} na fileira`, iguais.map((x) => x.offsetHeight).join(', '))
      const c = estilo.get(p)!
      if (/center|space-(between|around|evenly)/.test(c.justifyContent) && (c.display === 'grid' || (c.display === 'flex' && c.flexDirection === 'row'))) {
        const r = caixaDe(p)
        const [a, b] = [Math.min(...f.map((x) => caixaDe(x).left)) - r.left - parseFloat(c.paddingLeft), r.right - parseFloat(c.paddingRight) - Math.max(...f.map((x) => caixaDe(x).right))]
        if (Math.abs(a - b) > 4 && !f.some((x) => estilo.get(x)!.transform !== 'none')) acusa('fora do centro', `${nome(p)} → fileira de ${f.length}`, `sobra ${n(a)} à esquerda e ${n(b)} à direita`)
      }
    }
    if (fileiras.length > 2 && !/center/.test(estilo.get(p)!.justifyItems)) {
      const entre = fileiras.slice(1).map((f, i) => Math.min(...f.map((x) => x.offsetTop)) - Math.max(...fileiras[i]!.map((x) => x.offsetTop + x.offsetHeight)))
      if (linha(entre) > Math.max(3, Math.min(...entre) * 0.5) && fileiras.flat().every((x) => x.tagName === filhos[0]!.tagName)) acusa('vão desigual', `${nome(p)} → ${fileiras.length} fileiras`, entre.map(n).join(', '))
      const meios = fileiras.map((f) => (f[0]!.offsetLeft + f.at(-1)!.offsetLeft + f.at(-1)!.offsetWidth) / 2)
      if (linha(meios) <= 2) continue // cada fileira está no meio: começo diferente é o certo
      const comecos = [...new Set(fileiras.map((f) => f[0]!.offsetLeft))].sort((a, b) => a - b)
      comecos.slice(1).forEach((x, i) => x - comecos[i]! < 7 && acusa('quase alinhado', nome(p), `começos em ${comecos.join(', ')}`))
    }
  }

  // quase no centro da tela: ou é no centro, ou é de propósito em outro lugar
  for (const e of todos.filter((x) => /absolute|fixed/.test(estilo.get(x)!.position) && (temTexto(x) || pintada(x)))) {
    const r = caixaDe(e)
    const fora = r.left + r.width / 2 - W / 2
    if (Math.abs(fora) > 2 && Math.abs(fora) < 14 && r.width < W * 0.9) acusa('quase no centro', nome(e), `${n(fora)} px do meio`)
  }
  if (toque) for (const b of todos.filter((x) => x.matches('button, select, summary'))) {
    const r = caixaDe(b)
    if (Math.min(r.width, r.height) < 43) acusa('alvo pequeno', nome(b), `${n(r.width)} × ${n(r.height)}, mínimo 44`)
  }
  // título maior que o texto, e o botão principal nunca menor que o corpo
  const maior = (s: string) => Math.max(0, ...textos.filter((e) => e.matches(s)).map((e) => parseFloat(estilo.get(e)!.fontSize)))
  const [titulo, corpo] = [maior('h1, h2, .titulo'), maior('p, li, label')]
  if (titulo && corpo && titulo < corpo * 1.25) acusa('hierarquia', 'título × texto', `título ${n(titulo)} px, texto ${n(corpo)} px: menos de 1,25 vez`)
  return { desvios, letras, pecas: [...new Set([...folhas, ...caixas])].map((e) => { const r = caixaDe(e); return [nome(e), r.x, r.y, r.width, r.height].map((v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)) as Medida['pecas'][number] }) }
}
