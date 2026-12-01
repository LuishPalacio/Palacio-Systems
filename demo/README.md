# Palacio Systems · Demonstração conversacional

Página para o **link da bio** do post "Demonstração grátis →".

Quem clica cai direto numa conversa:

1. O agente da Palacio relembra a conversa das 23:47 do post e pergunta o ramo do visitante.
2. O visitante escolhe (ou escreve, ex.: "tenho uma barbearia") e dá um nome ao negócio.
3. O agente **vira o atendente daquele negócio**. O cabeçalho troca de nome e o visitante passa a ser o cliente.
4. A pessoa conversa como cliente: marca horário, faz pedido, pergunta preço… e vê os **bastidores** (o que o agente registrou).
5. No fim, aparece o **resultado do teste** ("0 pessoas da equipe envolvidas") e o botão **Quero meu agente**, que abre o seu WhatsApp com uma mensagem já escrita, por exemplo:
   > Oi! Sou Luis. Fiz o teste do agente de IA no site da Palacio simulando o Studio Bella (salão) e quero um agente assim no meu negócio.

É um site estático (HTML, CSS e JavaScript puro): não tem servidor, banco de dados nem custo por conversa. As respostas seguem um roteiro com dados de exemplo, e a conversa deixa claro desde o começo que é uma simulação: IA de verdade é o que vai no agente do cliente.

## Configuração

1. **WhatsApp:** já configurado em `assets/js/roteiro.js`, no campo `whatsapp` (formato 55 + DDD + número, só dígitos). Se trocar o número, mude também os links `wa.me` do `index.html`, que funcionam mesmo antes do JavaScript carregar.
2. **Endereço:** o site fica em `https://luishpalacio.github.io/Palacio-Systems/demo/` (GitHub Pages, publicado a partir da branch `main`). Se mudar o endereço (por exemplo, para um domínio próprio), atualize no `index.html` o `canonical`, o `og:url` e o `og:image`, que precisam ser endereços completos.

## Editar as falas

Tudo o que o agente diz está em `assets/js/roteiro.js`, comentado:

- `abertura` e `textos`: falas do agente da Palacio e respostas gerais.
- `segmentos`: um bloco por ramo (restaurante, clínica, loja, salão, oficina, imobiliária, outro), com saudação, sugestões, preços, horários e o que acontece em cada pedido.
- `subtipos`: variações reconhecidas pelo que o visitante escreve (pizzaria, barbearia, dentista, pet shop, ótica…), cada uma com cardápio/serviços próprios.

O `assets/js/app.js` só tem a lógica. Não precisa mexer nele para trocar textos.

## Testar

Abra o `index.html` no navegador. Para atravessar a conversa rapidinho, use `index.html?rapido`.

## Publicar

A demonstração fica na pasta `demo/` do repositório da landing page (`LuishPalacio/Palacio-Systems`). Qualquer push na branch `main` publica no GitHub Pages em 1 ou 2 minutos.

Link para a bio do Instagram: https://luishpalacio.github.io/Palacio-Systems/demo/ (com "P" e "S" maiúsculos; em minúsculas o GitHub responde "página não encontrada").

## Métricas (opcional)

Se a página tiver Google Tag Manager, Google Analytics ou Pixel da Meta, ela já envia estes eventos: `demo_inicio`, `demo_ramo`, `demo_nome`, `demo_meta` (o visitante concluiu um agendamento ou pedido), `demo_fim` e `demo_whatsapp` (clicou para falar com vocês).

## Arquivos

```
index.html
assets/css/style.css      identidade do post (preto, grade, azul #1F5FE8, Montserrat + JetBrains Mono)
assets/js/roteiro.js      falas e dados de exemplo
assets/js/app.js          motor da conversa
assets/img/logo-icon.svg  ícone da Palacio redesenhado em vetor a partir do logo
assets/img/og.png         imagem de prévia do link (1200×630)
```
