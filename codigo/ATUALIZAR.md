# Atualização semanal

`bash codigo/semana.sh` baixa a UmaTools e a umamusumedb, compara com `data.json`, grava, traz as imagens novas, remonta `index.html` e `img/` e testa. Para com erro se algo não bater e não envia nada ao GitHub.

## Se der erro
- **falta a descrição em português**: traduza e ponha em `complementos.json`, em `pt`, com o ID da skill. Use o mesmo vocabulário das outras (Trecho Intermediário, Trecho Final, Arrancada Final, pelotão).
- **separar iniciais e despertar**: a uma acabou de sair e a fonte ainda não tem a ordem. Confirme em duas fontes (Game8 e GameWith em japonês) e ponha em `complementos.json`, em `umas`: 3 iniciais e 4 de despertar (Lv 2 a 5), sempre por ID.
- **sem data de lançamento**: confirme em duas fontes e ponha em `complementos.json`, em `lancamento`.
- **está no site e sumiu da fonte**: não apague; veja o que mudou na fonte.
- **Global com problema novo** (testar.js): uma fórmula que o motor não entende. Não aumente a lista `sabidas` sem entender o motivo.

## Regras
- Ligar tudo pelo **ID**, nunca pelo nome: há skills diferentes com o mesmo nome.
- Não buscar nada no site da GameTora sem autorização do dono.
- Manter os créditos das fontes.

## Banners e versão
- `banners.json`: horários do Global em UTC e do JP no horário do Japão. Confirme em duas fontes. Banners futuros já confirmados podem ficar cadastrados.
- `versoes.json`: a primeira entrada é a versão atual. Mudança só de dados: aumente o último número (1.12 vira 1.12.1). Função nova: 1.13. Textos em `pt` e `en`.
- Depois de mudar esses dois arquivos rode `python3 codigo/montar.py` para atualizar a cópia que vai dentro do `index.html`.

## Imagens
- `img/*.js`: pacotes usados pelo site todo. `img/id/`: uma imagem por uma ou card, com o ID no nome; a home usa só as do `banners.json`. O montador cria as que faltam e não refaz as que existem.
- No artifact do Claude, envie de `img/id/` só as imagens dos banners atuais (a pasta inteira tem centenas de arquivos). Se faltar alguma, a home usa a do pacote.

## Publicar
Só depois de `semana.sh` terminar sem erro: `git add -A && git commit && git push`. O GitHub Pages atualiza sozinho.
