# Receita: som novo

1. Procure: `node ferramentas/arte/procura.mjs --som <palavras>`. Um tom diferente de um som que já existe resolve muita coisa.
2. Não achou? Acrescente **uma linha** em `conteudo/som/eventos.json` com `"estado": "falta"`. O jogo já pode chamar o evento.
3. Consiga o áudio, nesta ordem de preferência:
   - **Gravar.** Panela, porta, papel, boca. De graça, único e combina com o teatro.
   - **Biblioteca CC0.** Kenney (kenney.nl) e Freesound com o filtro CC0 ligado. Não exigem crédito.
   - **CC-BY.** Serve, mas exige crédito.
   - **Música gerada por IA.** Antes de usar, confira se o plano gratuito permite e guarde a data dos termos.
   - Nunca: trecho de música, programa, jogo ou vídeo do YouTube. Licença "NC" também não.
4. Ponha o WAV em `som/entrada/` e a origem em `conteudo/som/creditos.json`. **Sem licença anotada, não entra.**
5. Corte o silêncio, exporte as variações e mova para `som/<canal>/`.
6. Mude o estado para `pronto` e rode `node ferramentas/confere-acervo.mjs`.
7. Ouça **dentro da cena**, com a música tocando. Sozinho, todo som parece bom.
