import { expect, test } from 'vitest'
import { enderecoDaSala } from './endereco.ts'

test.each([
  ['queijo-rato-lua-mar', 'wss://queijo-rato-lua-mar.trycloudflare.com/ws'],
  [' https://Queijo-rato-lua-mar.trycloudflare.com/ ', 'wss://queijo-rato-lua-mar.trycloudflare.com/ws'],
  ['192.168.0.10:45870', 'ws://192.168.0.10:45870/ws'],
  ['http://26.1.2.3:45870', 'ws://26.1.2.3:45870/ws'],
])('%s', (texto, url) => expect(enderecoDaSala(texto)).toBe(url))

test.each(['', 'oi', 'javascript:alert(1)', 'ftp://x.com', 'https://', 'a b'])('recusa %j', (texto) =>
  expect(enderecoDaSala(texto)).toBeNull())
