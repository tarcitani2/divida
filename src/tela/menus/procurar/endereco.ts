/** Transforma o que a pessoa colou (link, código ou endereço da rede) no endereço da sala. */
export function enderecoDaSala(texto: string): string | null {
  const limpo = texto.trim()
  const codigo = /^[a-z0-9]+(-[a-z0-9]+)+$/i.test(limpo)
  const link = codigo ? `https://${limpo}.trycloudflare.com` : /^[\d.]+:\d+$/.test(limpo) ? `http://${limpo}` : limpo
  if (!/^https?:\/\/./i.test(link) || !URL.canParse(link)) return null
  const url = new URL(link)
  return `${url.protocol === 'https:' ? 'wss' : 'ws'}://${url.host}/ws`
}
