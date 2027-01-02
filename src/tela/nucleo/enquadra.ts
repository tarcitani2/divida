/** Toda cena se mede com 480 de altura. */
const ALTURA = 480
/** Quanto da sobra vai para cima do palco no celular em pé; o resto fica para o fosso. */
const EM_CIMA = 0.35

/** Tamanho e altura do palco. `parte` é quanto da tela ele pode ocupar; `largura`, o que precisa caber dos lados; `emCima`, a parte da sobra que fica acima dele. */
export function enquadra(w: number, h: number, parte: number, largura: number, emCima = EM_CIMA) {
  const z = Math.min((h / ALTURA) * parte, w / largura)
  return { z, topo: Math.max(0, h * parte - ALTURA * z) * emCima }
}
