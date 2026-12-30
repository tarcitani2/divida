// O pouco de `node:crypto` que a sala usa, para rodar na página.
export const randomInt = (n: number) => Math.floor(Math.random() * n)
export const randomUUID = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
