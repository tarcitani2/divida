# Receita: peça de arte nova

1. Procure: `node ferramentas/arte/procura.mjs <palavras>`. Se algo serve com outra cor ou tamanho, pare aqui.
2. Gere a arte com o pedido de `docs/visual/prompts.md` e ponha em `arte/entrada/`.
3. A pessoa aprova olhando.
4. Recorte, exporte em WebP com o dobro do tamanho de uso e mova para `arte/biblioteca/<grupo>/<id>.webp`.
5. Acrescente **uma linha** em `arte/catalogo.json`. As etiquetas são as palavras que alguém usaria para procurar.
6. Rode `node ferramentas/confere-acervo.mjs` e `python3 ferramentas/arte/prancha.py`.

O id descreve a coisa, não a piada: `envelope`, `geladeira`, `moto`.
