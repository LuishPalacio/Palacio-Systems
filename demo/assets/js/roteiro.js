/* =========================================================================
   PALACIO SYSTEMS · Demonstração conversacional — ROTEIRO
   -------------------------------------------------------------------------
   Tudo o que o agente fala mora neste arquivo. Edite à vontade.

   • Negócios, preços, horários e endereços são FICTÍCIOS (só para a demo).
   • Os padrões `re: /.../` recebem o texto do visitante em minúsculas e
     SEM acentos — por isso escreva-os sem acento ("horario", não "horário").
   • Nas falas, *texto* vira negrito e \n quebra a linha.
   • Funções como (b) => `...` recebem os dados do negócio simulado:
       b.nome   "Studio Bella"          b.de      "do Studio Bella"
       b.dia    "amanhã" / "na terça"    b.Dia     "Amanhã" / "Na terça"
       b.prof   "a Carla"                b.profDe  "da Carla"
       b.cli    ", Luis" (ou vazio)      b.emNome  "em nome de Luis"
   ========================================================================= */

window.PALACIO_CONFIG = {
  /* WhatsApp que recebe os contatos: só dígitos, com 55 + DDD.
     Exemplo: '5511999998888'. Enquanto estiver vazio, o botão abre o
     WhatsApp para o visitante escolher o contato. */
  whatsapp: '5511916140651',

  /* Mensagem que já chega digitada no seu WhatsApp quando o visitante
     termina o teste. */
  mensagemFinal: (r) =>
    `Oi! ${r.cliente ? `Sou ${r.cliente}. ` : ''}Fiz a simulação de atendimento no site da Palacio, com ${r.negocio}, e quero um agente de IA assim no meu negócio.`,

  /* Mensagem dos links "Falar com a equipe". */
  mensagemDireta: 'Oi! Vim pelo Instagram e quero saber mais sobre os agentes de IA da Palacio.',
};

(function () {
  'use strict';

  const brl = (v) =>
    'R$ ' + (Number.isInteger(v)
      ? v.toLocaleString('pt-BR')
      : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const lista = (itens) => (itens.length < 2 ? itens.join('') : itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1]);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const tabela = (cat) => cat.map((i) => `• ${i.nome} — ${brl(i.preco)}`).join('\n');

  window.ROTEIRO = {
    util: { brl, lista, cap, tabela },

    /* ---------------- Agente da Palacio (antes e depois do teste) ---------------- */
    abertura: [
      'Oi! 👋 Lembra dessa conversa do nosso post?',
      'Esse é o atendimento que um agente de IA da Palacio faz: responde às 23:47 sem ninguém da equipe precisar acordar 😄',
      'Aqui você vê isso numa *simulação*: eu viro o atendente de um negócio do seu ramo, com roteiro e dados de exemplo, e você testa como cliente. Leva 1 minuto. Qual é o seu ramo?',
    ],
    reperguntaRamo: 'E aí, qual é o seu ramo? Toca numa opção ali em cima ou escreve aqui 👇',
    ramoOutro: 'Massa! Me conta: qual é o seu ramo? Escreve aqui embaixo 👇',
    denovo: 'Bora de novo! Qual ramo você quer testar agora?',

    /* Perguntas "sobre a Palacio" que o visitante pode fazer fora da simulação */
    meta: [
      { re: /\b(quanto custa|preco|precos|valor|valores|plano|planos|mensalidade|investimento)\b/,
        fala: 'Os planos da Palacio são sob medida, e a equipe te mostra tudo na demonstração completa, que é grátis 😉' },
      { re: /\b(o que e isso|que e isso|como funciona|como assim|o que voce faz|quem e voce|quem e vc|nao entendi)\b/,
        fala: 'Isso é uma simulação: eu sigo um roteiro com dados de exemplo e viro o atendente de um negócio do seu ramo, para você testar como se fosse cliente 😄' },
      { re: /\b(humano|humana|pessoa|atendente|falar com alguem|equipe|whatsapp|telefone|contato|ligar|ligacao)\b/,
        fala: 'Claro! É só tocar em *Falar com a equipe* que eu te levo pro WhatsApp 😉', link: true },
      { re: /\b(robo|bot|chatbot|ia|chatgpt|gpt|inteligencia artificial)\b/,
        fala: 'Aqui é uma simulação com roteiro, feita para você ver o atendimento na prática. O agente de verdade usa IA e é treinado com os dados do seu negócio 🤖' },
    ],

    /* ---------------- Falas gerais ---------------- */
    textos: {
      /* agente da Palacio */
      oiRamo: 'Oi! 😊 Me conta: qual é o seu ramo? Toca numa opção ali em cima ou escreve aqui.',
      boaPergunta: 'Boa pergunta! A equipe te responde tudo no fim do teste 😉',
      qualRamo: 'Mas antes, me conta: qual é o seu ramo?',
      vamosNessa: (s) => `Legal, vamos nessa! ${s.emoji}`,
      nomePergunta: (s) => `Qual é o nome ${s.g === 'f' ? 'da sua' : 'do seu'} ${s.noun}? Se preferir, inventa um 😉`,
      oiNome: 'Oi! 😊 Me diz o nome do seu negócio, ou toca no nome de exemplo.',
      qualNome: 'Mas antes: qual é o nome do seu negócio?',
      naoPegueiNome: 'Não peguei o nome 😅 Pode escrever de novo?',
      anotado: (nome) => `Anotado: *${nome}* ✍️`,
      virando: 'Me dá 3 segundinhos que eu vou virar o atendente de vocês…',
      configurando: 'CONFIGURANDO O AGENTE',
      divisorCliente: 'AGORA VOCÊ É O CLIENTE',
      dicaCliente: 'Simulação com dados de exemplo: escreva como se fosse um cliente, ou toque numa sugestão 👇',
      fimSimulacao: 'FIM DA SIMULAÇÃO',
      curtiu: 'E aí, curtiu? 😄',
      punchline: (hora, d) => {
        const h = d.getHours();
        const dia = d.getDay();
        if (dia === 0) return `Você fez esse teste num domingo, às ${hora}. Muito negócio nem abre hoje, e quem manda mensagem fica sem resposta até segunda.`;
        if (h >= 19 || h < 5) return `Você fez esse teste às ${hora}. Nesse horário muito negócio já fechou, e quem manda mensagem fica sem resposta até o dia seguinte.`;
        if (h < 8) return `Você fez esse teste às ${hora}, antes de muito negócio abrir. Quem manda mensagem agora costuma esperar horas por uma resposta.`;
        if (dia === 6 && h >= 13) return `Você fez esse teste num sábado à tarde, às ${hora}. Muito negócio já fechou, e quem manda mensagem fica sem resposta até segunda.`;
        return `Você fez esse teste às ${hora}, em horário comercial. Agora imagina 15 clientes chamando ao mesmo tempo: o agente responde todos na hora, sem fila.`;
      },
      dadosExemplo: (b, s) => `Essa conversa foi uma simulação, com roteiro e dados de exemplo. O agente de verdade usa IA, aprende ${s.aprende} ${b.de} e atende direto no WhatsApp de vocês.`,
      convite: 'Quer ver isso funcionando com os dados do seu negócio? A demonstração completa é grátis 👇',
      novoTeste: 'NOVO TESTE',
      posTeste: 'Quer conversar com a nossa equipe? Toca em *Quero meu agente* que eu te levo pro WhatsApp 😉',
      valeu: 'Valeu por testar! 💙 Quando quiser, é só tocar em *Quero meu agente*.',

      /* agente do negócio simulado */
      oi: 'Oi! 😊 Como posso te ajudar?',
      imagina: 'Imagina! 😊 Posso te ajudar com mais alguma coisa?',
      tudoBem: 'Tudo bem! Posso ajudar com mais alguma coisa?',
      maisAlgo: 'Posso ajudar em mais alguma coisa?',
      despedida: (b, s) => `Imagina${b.cli}! Qualquer coisa, é só chamar ${s.heart}`,
      pensar: 'Sem problema! Fica tudo salvo aqui na conversa. É só chamar quando quiser 😉',
      robo: 'Sou um assistente virtual 🤖 Nesta simulação eu sigo um roteiro; o agente de verdade usa IA, atende a qualquer hora e chama alguém da equipe quando precisa.',
      humano: 'Claro! Já chamei alguém da equipe pra continuar com você 🙋 Enquanto isso, posso adiantar alguma coisa?',
      humanoBastidores: ['Conversa transferida para a equipe', 'Resumo do atendimento enviado junto'],
      horario24h: 'Aqui no WhatsApp eu respondo 24h 😉',
      combinado: (s) => `Combinado! 😊 Me conta o que você precisa: ${s.ajuda}`,
      fallback1: (s) => `Essa ficou fora do roteiro desta simulação 😅 O agente de verdade usa IA e responde com os dados do seu negócio.\nQuer testar ${s.testar}?`,
      fallback2: (s) => `Essa também ficou fora do roteiro da simulação 😅 Que tal testar ${s.testar}?`,
      soEsses: (sl) => `Nesse dia eu tenho só esses dois: ${sl[0]} ou ${sl[1]} 😊 Qual prefere?`,
      ocupado: (h, sl) => `Às ${h}h já está ocupado 😕 Tenho ${sl[0]} ou ${sl[1]}. Qual prefere?`,
      periodoTarde: (sl) => `À tarde eu tenho às ${sl[0]} e às ${sl[1]}. Qual prefere?`,
      semHorario: 'Sem problema! Se mudar de ideia, é só me chamar que eu vejo outro horário pra você 😉',
      sobrePalacio: 'Essa pergunta é pra equipe da Palacio 😉 Toca em *Encerrar teste* que eu te mostro como falar com eles.',
      amanhaFechado: 'Amanhã a gente não abre 😕 Mas ',
      hojeCheio: 'Hoje a agenda já está cheia 😕 Mas ',
      consultando: 'Deixa eu consultar aqui… 🔎',
      local: (s) => `Ficamos na ${s.endereco} 📍 Quer que eu te mande a localização?`,
      localEnviada: 'Prontinho! Te mandei o pin do mapa aqui na conversa 📍',
      tranquilo: 'Tranquilo! 😉 Posso ajudar com mais alguma coisa?',
      qualImovel: 'Claro! Qual imóvel você quer visitar? Se ainda não escolheu, te mostro as opções 😉',
      semImovel: 'Tranquilo! Se surgir algo com a sua cara, eu te aviso por aqui 😉',
      bastidoresSub: 'O que o agente fez enquanto falava com você:',
    },

    /* Só nos ramos de saúde: qualquer sinal de emergência tem prioridade. */
    emergencia: {
      re: /\b(emergencia|urgencia|urgente|socorro|desmai\w*|sangr\w*|infart\w*|avc|falta de ar|dor no peito|dor muito forte|dor forte)\b/,
      fala: 'Se for uma emergência, ligue *192 (SAMU)* ou vá agora ao pronto-socorro mais próximo 🚑\nPra consultas, posso te encaixar no primeiro horário disponível.',
      chips: ['Quero o primeiro horário'],
    },

    /* Gênero da primeira palavra de nomes comuns ("do Studio…", "da Clínica…") */
    generoNomes: {
      studio: 'm', estudio: 'm', espaco: 'm', salao: 'm', instituto: 'm', centro: 'm', consultorio: 'm',
      atelie: 'm', atelier: 'm', bistro: 'm', restaurante: 'm', bar: 'm', boteco: 'm', cafe: 'm',
      emporio: 'm', mercado: 'm', mercadinho: 'm', supermercado: 'm', armazem: 'm', auto: 'm', lar: 'm',
      grupo: 'm', escritorio: 'm', hotel: 'm', colegio: 'm', curso: 'm', laboratorio: 'm', pet: 'm',
      clube: 'm', box: 'm', buffet: 'm', sushi: 'm', spa: 'm', doce: 'm', lava: 'm', moto: 'm', posto: 'm',
      clinica: 'f', loja: 'f', casa: 'f', pizzaria: 'f', hamburgueria: 'f', lanchonete: 'f', padaria: 'f',
      confeitaria: 'f', doceria: 'f', sorveteria: 'f', cafeteria: 'f', cantina: 'f', churrascaria: 'f',
      pastelaria: 'f', marmitaria: 'f', barbearia: 'f', esmalteria: 'f', oficina: 'f', mecanica: 'f',
      borracharia: 'f', funilaria: 'f', imobiliaria: 'f', farmacia: 'f', drogaria: 'f', otica: 'f',
      joalheria: 'f', papelaria: 'f', livraria: 'f', floricultura: 'f', academia: 'f', escola: 'f',
      agencia: 'f', consultoria: 'f', pousada: 'f', estetica: 'f', empresa: 'f', brasa: 'f',
      boutique: 'f', perfumaria: 'f', lavanderia: 'f', adega: 'f', distribuidora: 'f',
    },

    /* ---------------- Os ramos ---------------- */
    segmentos: {
      restaurante: {
        rotulo: 'Restaurante', emoji: '🍽️', noun: 'restaurante', g: 'm', exemplo: 'Bistrô Aurora', reacao: 'que delícia',
        insight: (n) => `Em ${n}, o WhatsApp lota justo na hora do movimento, quando ninguém tem mão livre pra responder.`,
        setup: ['Cardápio e preços', 'Área e taxa de entrega', 'Reservas de mesa', 'Tom de voz da casa'],
        aprende: 'o cardápio, os preços e as reservas',
        saudacao: (b, s) => `Olá! Aqui é o atendimento ${b.de} ${s.emoji} Posso te passar o cardápio, anotar seu pedido pra entrega ou reservar uma mesa.`,
        chipsPrincipal: ['Quero pedir pra entrega', 'Reservar uma mesa'],
        sugestoes: ['O que vocês recomendam hoje?', 'Vocês entregam?', 'Quero reservar uma mesa'],
        ajuda: 'posso te passar o cardápio, anotar um pedido ou reservar uma mesa.',
        testar: 'um pedido ou uma reserva',
        dias: [0, 2, 3, 4, 5, 6], hojeAte: 20,
        horario: 'Abrimos de terça a domingo, das 11h30 às 23h.',
        endereco: 'Rua das Flores, 120, Centro',
        pagamento: 'Aceitamos Pix, cartão e vale-refeição.',
        catalogo: [
          { nome: 'Parmegiana com fritas', preco: 42 },
          { nome: 'Risoto de cogumelos', preco: 48 },
          { nome: 'Filé ao molho madeira', preco: 56 },
        ],
        intents: [
          { re: /\b(reserv\w*|mesa|mesas|lugar|lugares)\b/, fluxo: 'reserva' },
          { re: /\b(entreg\w*|delivery|pedido|pedir|peco|encomend\w*|ifood|levar|viagem|marmit\w*)\b|\bquero (o|a|um|uma|1|2|dois|duas)\b/, fluxo: 'pedido' },
          { re: /\b(vegetarian\w*|vegan\w*|gluten|lactose|alergi\w*|celiac\w*|light|fit)\b/,
            fala: 'Temos opções vegetarianas, sem glúten e sem lactose 🌱 É só avisar no pedido que a cozinha prepara do jeitinho certo. Quer pedir?',
            chips: ['Quero pedir pra entrega'], oferta: 'pedido' },
          { re: /\b(cardapio|menu|prato|pratos|comida|almoco|jantar|janta|sugest\w*|especial|destaque|recomend\w*|quanto|preco|precos|valor|valores|custa|opcoes|sabor|sabores|o que tem)\b/,
            fala: (b, s) => `Hoje o destaque da casa é *${s.catalogo[0].nome}* (${brl(s.catalogo[0].preco)}) 😋\nTambém saem muito: ${s.catalogo[1].nome} (${brl(s.catalogo[1].preco)}) e ${s.catalogo[2].nome} (${brl(s.catalogo[2].preco)}).\nQuer pedir pra entrega ou reservar uma mesa?`,
            chips: ['Quero pedir pra entrega', 'Reservar uma mesa'] },
          { item: true, fluxo: 'pedido' },
        ],
        reserva: {
          horarios: ['20h', '21h30'],
          oferta: (b, s, pessoas) => (pessoas
            ? `Claro! Pra ${pessoas}, ${b.dia} tenho mesa às 20h e às 21h30. Qual horário prefere?`
            : `Claro! ${b.Dia} tenho mesa às 20h e às 21h30. Pra quantas pessoas e em qual horário?`),
          pedeNome: 'Perfeito! Em nome de quem fica a reserva?',
          confirma: (b, s, pessoas, h) => `Mesa para ${pessoas} reservada ${b.dia} às ${h}, ${b.emNome} ✓\nVou te mandar um lembrete 1h antes 😉`,
          bastidores: () => ['Mesa reservada no sistema', 'Equipe do salão avisada', 'Lembrete agendado para 1h antes'],
          meta: 'Mesa reservada',
        },
        pedido: {
          abertura: () => 'Entregamos sim! 🛵 A taxa é R$ 6 e chega em 35 a 45 minutos. O que vai ser?',
          naoTem: (b, s) => `Esse não tem hoje 😕 Que tal *${s.catalogo[0].nome}*, o mais pedido da casa?`,
          resumo: (b, s, item) => `Anotado: 1× ${item.nome} (${brl(item.preco)}).\nCom a entrega, fica *${brl(item.preco + 6)}*. Vai pagar no Pix ou na entrega?`,
          confirma: (b, s, item, pix) => (pix
            ? 'Pedido confirmado ✓ Te mandei a chave Pix aqui. Caiu, a cozinha já começa, e chega em uns 40 minutos 😋'
            : 'Pedido confirmado ✓ O entregador leva a maquininha. Chega em uns 40 minutos 😋'),
          bastidores: () => ['Pedido enviado para a cozinha', 'Entregador avisado da rota', 'Cliente salvo para promoções'],
          meta: 'Pedido confirmado',
        },
      },

      clinica: {
        rotulo: 'Clínica', emoji: '🩺', noun: 'clínica', g: 'f', exemplo: 'Clínica Vida', reacao: 'ótimo',
        insight: (n) => `Em ${n}, paciente que não consegue marcar na hora costuma procurar outro lugar.`,
        setup: ['Especialidades e profissionais', 'Agenda de consultas', 'Convênios aceitos', 'Regras de atendimento'],
        aprende: 'os profissionais, os convênios e a agenda',
        saudacao: (b, s) => `Olá! Você está falando com o atendimento ${b.de} ${s.emoji} Posso agendar consultas, informar valores e tirar dúvidas sobre convênios.`,
        principal: 'agenda',
        sugestoes: ['Quero marcar uma consulta', 'Vocês aceitam convênio?', 'Quanto custa a consulta?'],
        ajuda: 'posso agendar uma consulta, passar valores ou tirar dúvidas sobre convênios.',
        testar: 'marcar uma consulta',
        dias: [1, 2, 3, 4, 5, 6],
        horario: 'Atendemos de segunda a sexta, das 7h às 19h, e aos sábados até o meio-dia.',
        endereco: 'Av. Central, 500, sala 12',
        pagamento: 'Aceitamos Pix, cartão em até 3× e os principais convênios.',
        prof: { nome: 'Dra. Ana', g: 'f' },
        emergencia: true,
        preco: () => 'A consulta particular é *R$ 180*, com retorno gratuito em até 30 dias. Quer agendar?',
        especialidades: 'Atendemos clínica geral, pediatria, ginecologia e dermatologia.',
        plano: {
          pergunta: 'Trabalhamos com os principais convênios e também atendemos particular. Qual é o seu plano?',
          anotado: 'Anotado ✓ Vou confirmar a cobertura do seu plano na hora do agendamento. Quer marcar a consulta?',
          atende: 'Atendemos vários convênios, sim! Vou confirmar a cobertura do seu plano na hora do agendamento ✓ Quer marcar a consulta?',
        },
        intents: [
          { re: /\b(convenio\w*|plano|planos|unimed|amil|bradesco|sulamerica|hapvida|notredame|intermedica|porto seguro|cassi|golden cross|particular)\b/, fluxo: 'plano' },
          { re: /\b(quanto|preco|precos|valor|valores|custa)\b/, fala: (b, s) => s.preco(b), chips: ['Quero agendar', 'Vocês aceitam convênio?'], oferta: 'agenda' },
          { re: /\b(exame|exames|resultado|resultados|laudo)\b/,
            fala: 'Os resultados ficam prontos em até 3 dias úteis 📄 Assim que sair, eu te aviso por aqui.', chips: ['Quero marcar uma consulta'] },
          { re: /\b(especialidade\w*|medico|medica|medicos|doutor|doutora|dra|dr|pediatr\w*|ginecolog\w*|cardiolog\w*|dermatolog\w*|tratamento\w*|procedimento\w*|o que voces fazem)\b/,
            fala: (b, s) => `${s.especialidades} Quer agendar?`, chips: ['Quero agendar'], oferta: 'agenda' },
          { re: /\b(consulta|consultas|marcar|marca|agend\w*|horario|horarios|vaga|encaixe|avaliacao|atendimento|retorno|disponivel|amanha|hoje|quero|queria|gostaria)\b/, fluxo: 'agenda' },
        ],
        agenda: {
          manha: ['8h30', '10h'], tarde: ['14h', '16h30'],
          oferta: (b, s, sl) => `Tenho horários com ${b.prof} ${b.dia} às ${sl[0]} e às ${sl[1]}. Qual fica melhor?`,
          pedeNome: 'Perfeito! Em nome de quem fica a consulta?',
          confirma: (b, s, h) => `Consulta confirmada ✓\n${b.Dia} às ${h}, com ${b.prof}.\nEu te lembro na véspera. E não esquece de trazer um documento com foto 😉`,
          bastidores: (b) => [`Consulta na agenda ${b.profDe}`, 'Ficha do paciente criada', 'Lembrete agendado para a véspera'],
          meta: 'Consulta marcada',
        },
      },

      loja: {
        rotulo: 'Loja', emoji: '🛍️', noun: 'loja', g: 'f', exemplo: 'Loja Bossa', reacao: 'boa',
        insight: (n) => `Em ${n}, o cliente pergunta preço e disponibilidade a qualquer hora e compra de quem responde primeiro.`,
        setup: ['Catálogo e estoque', 'Formas de pagamento', 'Prazos de entrega', 'Política de trocas'],
        aprende: 'o catálogo, o estoque e as formas de pagamento',
        saudacao: (b, s) => `Oi! Que bom te ver por aqui ${s.emoji} Aqui é o atendimento ${b.de}. Posso consultar estoque, preços e prazos, e separar um produto pra você.`,
        principal: 'compra',
        sugestoes: ['Tem esse tênis no 39?', 'Qual o prazo de entrega?', 'Aceitam Pix?'],
        ajuda: 'posso consultar o estoque, passar preços e prazos ou separar um produto pra você.',
        testar: 'uma compra',
        dias: [1, 2, 3, 4, 5, 6],
        horario: 'A loja física abre de segunda a sábado, das 9h às 19h.',
        endereco: 'Rua do Comércio, 45, Centro',
        pagamento: 'Aceitamos Pix, cartão em até 3× sem juros e dinheiro na loja 💳 No Pix ainda tem 5% de desconto!',
        catalogo: [
          { nome: 'Tênis Urban', preco: 249.9, tam: 'calcado', cores: ['preto', 'branco'] },
          { nome: 'Jaqueta jeans', preco: 189.9, tam: 'roupa', cores: ['azul-claro', 'azul-escuro'] },
          { nome: 'Camiseta básica', preco: 59.9, tam: 'roupa', cores: ['branco', 'preto'] },
        ],
        intents: [
          { re: /\b(troca|trocar|devol\w*|defeito|garantia)\b/,
            fala: 'Você tem até 30 dias pra trocar, é só trazer o produto com a etiqueta 👍 Nas compras online, a primeira troca é por nossa conta.' },
          { re: /\b(entreg\w*|prazo|frete|envio|enviam|chega|correio\w*|sedex|motoboy|retirar|retirada)\b/,
            fala: 'Entregamos em toda a cidade em até 2 dias úteis 🚚 Frete grátis acima de R$ 199. Pra outras cidades, envio pelos Correios.' },
          { item: true, fluxo: 'compra' },
          { re: /\b(estoque|tamanho|numero|disponivel|disponiveis|comprar|compra|separa\w*|esse|essa|desse|dessa|modelo|cor|cores|3[3-9]|4[0-6])\b/, fluxo: 'compra' },
          { re: /\b(quanto|preco|precos|valor|valores|custa|promo\w*|desconto\w*|liquida\w*|oferta\w*|vendid\w*|novidade\w*|o que tem|catalogo)\b/,
            fala: (b, s) => `Os mais vendidos da semana:\n${tabela(s.catalogo)}\nQuer que eu separe algum?`,
            chips: (s) => [`${s.catalogo[0].nome}, por favor`] },
        ],
        compra: {
          temSim: (b, s, item, extra) => `Tenho sim! ✓ *${item.nome}*${extra}. Sai por ${brl(item.preco)} ou 3× sem juros. Quer que eu separe pra você?`,
          preco: (b, s, item, extra) => `*${item.nome}* sai por ${brl(item.preco)} ou 3× sem juros${extra}. Quer que eu separe pra você?`,
          separado: () => 'Separado ✓ Fica reservado pra você por 24h. Prefere retirar na loja ou receber em casa?',
          confirma: (b, s, item, casa) => (casa
            ? 'Perfeito! Te mandei o link de pagamento aqui na conversa. Pagou, a gente já despacha 🚚'
            : 'Combinado! Te mandei o link de pagamento aqui na conversa. É só pagar e retirar quando quiser 😉'),
          bastidores: () => ['Produto reservado no estoque', 'Link de pagamento gerado', 'Venda registrada no sistema'],
          meta: 'Venda encaminhada',
        },
      },

      salao: {
        rotulo: 'Salão', emoji: '✂️', noun: 'salão', g: 'm', exemplo: 'Studio Bella', reacao: 'adoro',
        insight: (n) => `Em ${n}, muito pedido de horário chega à noite e no domingo, justo quando ninguém está olhando o celular.`,
        setup: ['Serviços e preços', 'Agenda da equipe', 'Horário de funcionamento', 'Tom de voz da marca'],
        aprende: 'os serviços, os preços e a agenda',
        saudacao: (b, s) => `Oi! Aqui é o atendimento ${b.de} ${s.emoji} Quer marcar um horário, ver os preços ou conhecer nossos serviços?`,
        principal: 'agenda',
        sugestoes: ['Tem horário amanhã de manhã?', 'Quanto custa uma escova?', 'Vocês abrem sábado?'],
        ajuda: 'posso marcar um horário, passar os preços ou te contar sobre os serviços.',
        testar: 'um agendamento',
        dias: [2, 3, 4, 5, 6],
        horario: 'Abrimos de terça a sábado, das 9h às 19h. Sábado costuma lotar, viu?',
        endereco: 'Rua das Palmeiras, 88, Jardim',
        pagamento: 'Aceitamos Pix, cartão de crédito e débito.',
        prof: { nome: 'Carla', g: 'f' },
        heart: '💜',
        catalogo: [
          { nome: 'Corte feminino', preco: 90 },
          { nome: 'Escova', preco: 60 },
          { nome: 'Hidratação', preco: 80 },
          { nome: 'Manicure', preco: 35 },
        ],
        intents: [
          { re: /\b(quanto|preco|precos|valor|valores|custa|tabela)\b/, fluxo: 'preco' },
          { re: /\b(servico|servicos|fazem|trabalham|procedimento\w*|opcoes)\b/,
            fala: (b, s) => `Fazemos ${lista(s.catalogo.map((i) => i.nome.toLowerCase()))} ${s.emoji} Quer agendar algum?`,
            chips: ['Quero agendar'], oferta: 'agenda' },
          { re: /\b(horario|horarios|agend\w*|marcar|marca|vaga|encaixe|amanha|hoje|disponivel|reserv\w*|atende|atender|quero|queria|gostaria)\b/, fluxo: 'agenda' },
          { item: true, fluxo: 'preco' },
        ],
        agenda: {
          manha: ['9h', '10h30'], tarde: ['14h', '16h30'],
          poster: 'Temos às 9h e às 10h30. Já deixo reservado no seu nome?',
          oferta: (b, s, sl) => `Temos ${b.dia} às ${sl[0]} e às ${sl[1]} com ${b.prof}. Qual prefere?`,
          pedeNome: 'Perfeito! Qual o seu nome?',
          confirma: (b, s, h) => `Pronto${b.cli}! Reservado ${b.dia} às ${h} com ${b.prof}${b.servico ? ` (${b.servico.toLowerCase()})` : ''} ✓\nTe mando um lembrete 1h antes ${s.heart}`,
          bastidores: (b) => [`Horário reservado na agenda ${b.profDe}`, 'Cliente salvo no cadastro', 'Lembrete agendado para 1h antes'],
          meta: 'Horário agendado',
        },
      },

      oficina: {
        rotulo: 'Oficina', emoji: '🔧', noun: 'oficina', g: 'f', exemplo: 'Auto Center Rota', reacao: 'show',
        insight: (n) => `Em ${n}, o cliente quer saber preço e prazo antes de sair de casa, e chama a próxima se ninguém responde.`,
        setup: ['Serviços e orçamentos', 'Agenda do box', 'Status dos carros', 'Peças em estoque'],
        aprende: 'os serviços, os orçamentos e a agenda do box',
        saudacao: (b, s) => `Olá! Aqui é o atendimento ${b.de} ${s.emoji} Posso passar orçamento, agendar um serviço e te contar como está o seu carro.`,
        principal: 'agenda',
        sugestoes: ['Quanto custa a troca de óleo?', 'Quero agendar uma revisão', 'Meu carro já está pronto?'],
        ajuda: 'posso passar um orçamento, agendar um serviço ou ver como está o seu carro.',
        testar: 'um agendamento ou a consulta do seu carro',
        dias: [1, 2, 3, 4, 5, 6],
        horario: 'Funcionamos de segunda a sexta, das 8h às 18h, e no sábado até o meio-dia.',
        endereco: 'Av. dos Bandeirantes, 1500',
        pagamento: 'Aceitamos Pix, débito e cartão de crédito em até 6×.',
        heart: '🔧',
        intents: [
          { re: /\b(agend\w*|marcar|marca|vaga|levar o carro|deixar o carro|trazer o carro|encaixe)\b/, fluxo: 'agenda' },
          { re: /\b(pronto|pronta|status|andamento|ficou|previsao|quando fica|ja esta|ja ta|como esta|como ta)\b/, fluxo: 'status' },
          { re: /\boleo\b/, fluxo: 'oleo' },
          { re: /\b(alinhamento|balanceamento|pneu|pneus|cambagem)\b/,
            fala: 'Alinhamento e balanceamento saem *R$ 120* e ficam prontos em 1 hora ⏱️ Quer agendar?', chips: ['Quero agendar', 'Vou pensar'], oferta: 'agenda' },
          { re: /\b(freio\w*|pastilha\w*|barulho\w*|ruido\w*|luz|painel|motor|suspensao|embreagem|amortecedor\w*|bateria|ar condicionado)\b/,
            fala: 'Pra isso o ideal é uma avaliação: a gente olha o carro sem compromisso e te passa o orçamento na hora 🔧 Quer agendar?', chips: ['Quero agendar', 'Vou pensar'], oferta: 'agenda' },
          { re: /\brevis\w*\b/,
            fala: 'A revisão básica sai a partir de *R$ 349*, com 30 itens checados ✓ Quer agendar?', chips: ['Quero agendar', 'Vou pensar'], oferta: 'agenda' },
          { re: /\b(quanto|preco|precos|valor|valores|custa|orcamento\w*|servico\w*)\b/,
            fala: 'Me diz qual serviço você precisa que eu te passo o orçamento na hora 😉 Os mais pedidos:\n• Troca de óleo — a partir de R$ 189\n• Alinhamento e balanceamento — R$ 120\n• Revisão básica — a partir de R$ 349',
            chips: ['Troca de óleo', 'Quero agendar uma revisão'] },
          { re: /\b(quero|queria|preciso|gostaria)\b/, fluxo: 'agenda' },
        ],
        oleo: {
          pergunta: 'A troca de óleo com filtro sai a partir de *R$ 189*, dependendo do modelo. Qual é o seu carro?',
          chips: ['Onix 2020', 'HB20 2019'],
          resposta: 'Pra esse modelo fica *R$ 219* com óleo sintético, e leva uns 40 minutos ⏱️ Quer agendar?',
        },
        status: {
          fala: () => {
            const d = new Date();
            const quando = d.getDay() === 0 || d.getHours() >= 16 ? 'amanhã às 10h' : 'hoje às 17h';
            return `Achei aqui! Seu carro está na etapa final, a lavagem 🧽 Fica pronto ${quando}, e eu te aviso por aqui assim que liberar.`;
          },
          bastidores: () => ['Status consultado no sistema da oficina', 'Aviso automático programado para a liberação'],
          meta: 'Status do carro informado',
        },
        agenda: {
          manha: ['8h', '10h'], tarde: ['13h', '15h30'],
          oferta: (b, s, sl) => `Tenho vaga no box ${b.dia} às ${sl[0]} ou às ${sl[1]}. Qual fica melhor?`,
          pedeNome: 'Show! Em nome de quem eu agendo?',
          confirma: (b, s, h) => `Agendado ✓ ${b.Dia} às ${h}, ${b.emNome}.\nÉ só chegar com o carro: o box já vai estar reservado 🔧`,
          bastidores: () => ['Box reservado na agenda', 'Peças separadas no estoque', 'Lembrete agendado para a véspera'],
          meta: 'Serviço agendado',
        },
      },

      imobiliaria: {
        rotulo: 'Imobiliária', emoji: '🏠', noun: 'imobiliária', g: 'f', exemplo: 'Lar Imóveis', reacao: 'excelente',
        insight: (n) => `Em ${n}, o lead esfria rápido: quem demora pra responder perde a visita pra concorrência.`,
        setup: ['Imóveis disponíveis', 'Agenda dos corretores', 'Documentação e garantias', 'Qualificação de leads'],
        aprende: 'os imóveis, os corretores e a agenda de visitas',
        saudacao: (b, s) => `Olá! Aqui é o atendimento ${b.de} ${s.emoji} Posso te mostrar imóveis disponíveis, agendar visitas e tirar dúvidas sobre documentação.`,
        principal: 'busca',
        sugestoes: ['Procuro apê de 2 quartos pra alugar', 'Quero agendar uma visita', 'Quais documentos preciso?'],
        ajuda: 'posso te mostrar imóveis, agendar uma visita ou explicar a documentação.',
        testar: 'uma busca de imóvel',
        dias: [1, 2, 3, 4, 5, 6],
        horario: 'Atendemos de segunda a sexta, das 9h às 18h, e no sábado até as 13h. Visitas com hora marcada.',
        endereco: 'Rua XV de Novembro, 300, Centro',
        pagamento: 'Pra alugar, aceitamos seguro-fiança, caução ou fiador. Pra comprar, ajudamos com o financiamento.',
        prof: { nome: 'corretor Marcos', g: 'm' },
        heart: '🏠',
        imoveis: {
          aluguel: [
            { icone: '🏢', nome: 'Apto 2 quartos · Centro', det: '68 m² · 1 vaga · R$ 2.100/mês', chip: 'Visitar o do Centro', keys: ['centro'], ref: 'no apê do Centro' },
            { icone: '🏢', nome: 'Apto 2 quartos · Jardim América', det: '74 m² · varanda · R$ 2.450/mês', chip: 'Visitar o do Jardim', keys: ['jardim', 'america', 'varanda'], ref: 'no apê do Jardim América' },
            { icone: '🏡', nome: 'Casa 2 quartos · Vila Nova', det: '90 m² · quintal · R$ 2.300/mês', chip: 'Visitar a casa', keys: ['casa', 'vila', 'quintal'], ref: 'na casa da Vila Nova' },
          ],
          venda: [
            { icone: '🏢', nome: 'Apto 2 quartos · Centro', det: '68 m² · 1 vaga · R$ 420 mil', chip: 'Visitar o do Centro', keys: ['centro'], ref: 'no apê do Centro' },
            { icone: '🏢', nome: 'Apto 3 quartos · Jardim América', det: '96 m² · 2 vagas · R$ 610 mil', chip: 'Visitar o do Jardim', keys: ['jardim', 'america'], ref: 'no apê do Jardim América' },
            { icone: '🏡', nome: 'Casa 3 quartos · Vila Nova', det: '140 m² · quintal · R$ 680 mil', chip: 'Visitar a casa', keys: ['casa', 'vila', 'quintal'], ref: 'na casa da Vila Nova' },
          ],
        },
        intents: [
          { re: /\b(document\w*|fiador|garantia|caucao|seguro fianca|papelada|contrato|renda|comprovante\w*)\b/,
            fala: 'Pra alugar, você pode usar seguro-fiança, caução ou fiador 📄 Os documentos básicos são RG, CPF e comprovante de renda. Quer que eu te mande a lista completa?',
            chips: ['Quero a lista', 'Procuro apê de 2 quartos pra alugar'], oferta: 'lista' },
          { re: /\b(vender|vendo|avalia\w*|anunciar|meu imovel|minha casa|meu apartamento|meu ape|administra\w*)\b/, fluxo: 'avaliacao' },
          { re: /\b(alug\w*|compr\w*|venda|apartamento\w*|apto|ape|apes|casa|casas|quarto|quartos|imovel|imoveis|kitnet|kit|studio|sala comercial|terreno|procuro|busco|procurando|opcoes)\b/, fluxo: 'busca' },
          { re: /\b(visita\w*|agend\w*|conhecer|marcar|ver o imovel|pessoalmente)\b/, fluxo: 'visita' },
          { re: /\b(quanto|preco|precos|valor|valores|custa|condominio|iptu)\b/,
            fala: 'Por aqui, os aluguéis de 2 quartos ficam entre R$ 1.900 e R$ 2.600, com condomínio a partir de R$ 380. Quer ver as opções disponíveis?',
            chips: ['Quero ver as opções'], oferta: 'busca' },
        ],
        simples: { lista: 'Prontinho! Te mandei a lista completa aqui na conversa 📄 Qualquer dúvida, é só chamar.' },
        busca: {
          intro: 'Separei 3 opções que combinam com o que você procura 👇',
          pergunta: 'Quer agendar uma visita em algum?',
        },
        agenda: {
          manha: ['10h', '11h30'], tarde: ['16h', '17h30'],
          oferta: (b, s, sl) => `Ótima escolha! Posso agendar com o ${s.prof.nome} ${b.dia} às ${sl[0]} ou às ${sl[1]}. Qual fica melhor?`,
          pedeNome: 'Perfeito! Qual o seu nome?',
          confirma: (b, s, h) => `Visita agendada ✓\n${b.Dia} às ${h}${b.imovel ? `, ${b.imovel.ref}` : ''}. O ${s.prof.nome} vai te encontrar lá 🏠`,
          bastidores: (b) => [`Visita na agenda ${b.profDe}`, 'Lead qualificado no CRM', 'Corretor avisado no WhatsApp'],
          meta: 'Visita agendada',
        },
        avaliacao: {
          intro: 'Fazemos sim! Um corretor vai até o imóvel, sem custo, e te passa a avaliação em até 48h 🏡',
          manha: ['10h', '11h30'], tarde: ['16h', '17h30'],
          oferta: (b, s, sl) => `Posso agendar a visita do ${s.prof.nome} ${b.dia} às ${sl[0]} ou às ${sl[1]}. Qual fica melhor?`,
          pedeNome: 'Perfeito! Em nome de quem eu agendo?',
          confirma: (b, s, h) => `Avaliação agendada ✓\n${b.Dia} às ${h}, ${b.emNome}. O ${s.prof.nome} vai até o imóvel e te passa o valor em até 48h 🏡`,
          bastidores: (b) => [`Avaliação na agenda ${b.profDe}`, 'Imóvel cadastrado para captação', 'Corretor avisado no WhatsApp'],
          meta: 'Avaliação agendada',
        },
      },

      outro: {
        rotulo: 'Outro ramo', emoji: '✨', noun: 'negócio', g: 'm', exemplo: 'Empresa Exemplo', reacao: 'legal',
        insight: () => 'Seja qual for o ramo, quem manda mensagem quer resposta rápida, e costuma fechar com quem responde primeiro.',
        setup: ['Serviços e valores', 'Agenda e horários', 'Perguntas frequentes', 'Tom de voz da marca'],
        aprende: 'os serviços, os preços e a agenda',
        saudacao: (b, s) => `Olá! Aqui é o atendimento ${b.de} ${s.emoji} Posso tirar dúvidas, passar valores e agendar um horário pra você.`,
        principal: 'agenda',
        sugestoes: ['Como funciona?', 'Quanto custa?', 'Quero agendar um horário'],
        ajuda: 'posso tirar dúvidas, passar valores ou agendar um horário.',
        testar: 'um agendamento',
        dias: [1, 2, 3, 4, 5],
        horario: 'Atendemos de segunda a sexta, das 8h às 18h.',
        endereco: 'Rua Principal, 100, Centro',
        pagamento: 'Aceitamos Pix, boleto e cartão de crédito.',
        intents: [
          { re: /\b(como funciona|como e que funciona|funciona como|explica\w*|como trabalham|o que voces fazem)\b/,
            fala: 'É bem simples: você me conta o que precisa, eu te passo as opções e os valores e já deixo tudo agendado com a equipe 😉 Quer marcar um horário?',
            chips: ['Quero agendar um horário', 'Quanto custa?'], oferta: 'agenda' },
          { re: /\b(quanto|preco|precos|valor|valores|custa|orcamento\w*)\b/, fluxo: 'orcamento' },
          { re: /\b(agend\w*|marcar|marca|horario|horarios|vaga|reuniao|visita|atendimento|consulta|amanha|hoje|quero|queria|gostaria)\b/, fluxo: 'agenda' },
        ],
        orcamento: {
          pergunta: 'Os valores dependem do que você precisa 😊 Me conta rapidinho que eu já te passo certinho.',
          confirma: 'Anotado ✓ Já passei pra equipe preparar o seu orçamento, e ele chega aqui mesmo, ainda hoje.',
          bastidores: ['Pedido de orçamento registrado', 'Equipe avisada com o resumo da conversa'],
          meta: 'Orçamento solicitado',
          depois: 'Enquanto isso, quer agendar um horário pra conversar com a equipe?',
        },
        agenda: {
          manha: ['9h', '10h30'], tarde: ['15h', '16h30'],
          oferta: (b, s, sl) => `Tenho ${b.dia} às ${sl[0]} ou às ${sl[1]}. Qual fica melhor pra você?`,
          pedeNome: 'Perfeito! Qual o seu nome?',
          confirma: (b, s, h) => `Agendado ✓ ${b.Dia} às ${h}, ${b.emNome}.\nTe mando um lembrete na véspera 😉`,
          bastidores: () => ['Horário reservado na agenda', 'Contato salvo no cadastro', 'Lembrete agendado para a véspera'],
          meta: 'Horário agendado',
        },
      },
    },

    /* ---------------- Variações detectadas pelo que o visitante escreve ----------------
       A primeira regra que combinar vence. `seg` diz qual roteiro usar; o resto
       substitui os dados do ramo (nome, emoji, cardápio, profissional…). */
    subtipos: [
      { re: /\bpizza\w*/, seg: 'restaurante', noun: 'pizzaria', g: 'f', emoji: '🍕', exemplo: 'Pizzaria Napoli',
        catalogo: [{ nome: 'Pizza de calabresa', preco: 52 }, { nome: 'Pizza margherita', preco: 49 }, { nome: 'Pizza quatro queijos', preco: 58 }] },
      { re: /\b(hamburg\w*|burger\w*|smash)\b/, seg: 'restaurante', noun: 'hamburgueria', g: 'f', emoji: '🍔', exemplo: 'Brasa Burger',
        catalogo: [{ nome: 'Smash duplo', preco: 36 }, { nome: 'Cheddar bacon', preco: 42 }, { nome: 'Veggie burger', preco: 34 }] },
      { re: /\b(sushi|japones\w*|temaki\w*|oriental)\b/, seg: 'restaurante', noun: 'restaurante japonês', g: 'm', emoji: '🍣', exemplo: 'Sushi Kaze',
        catalogo: [{ nome: 'Combinado de 20 peças', preco: 79 }, { nome: 'Temaki de salmão', preco: 34 }, { nome: 'Hot roll', preco: 29 }] },
      { re: /\b(padaria|panific\w*)\b/, seg: 'restaurante', noun: 'padaria', g: 'f', emoji: '🥐', exemplo: 'Padaria Trigo Bom',
        catalogo: [{ nome: 'Cesta de café da manhã', preco: 89 }, { nome: 'Bolo de cenoura', preco: 32 }, { nome: 'Pão de queijo (dúzia)', preco: 18 }] },
      { re: /\b(cafeteria|cafe|coffee)\b/, seg: 'restaurante', noun: 'cafeteria', g: 'f', emoji: '☕', exemplo: 'Café Grão',
        catalogo: [{ nome: 'Brunch completo', preco: 49 }, { nome: 'Cappuccino', preco: 14 }, { nome: 'Torta de limão', preco: 16 }] },
      { re: /\b(doceria|confeitaria|doces|bolos?|brigadeir\w*)\b/, seg: 'restaurante', noun: 'confeitaria', g: 'f', emoji: '🧁', exemplo: 'Doce Encanto',
        catalogo: [{ nome: 'Bolo de brigadeiro (1 kg)', preco: 95 }, { nome: 'Cento de docinhos', preco: 120 }, { nome: 'Torta de limão', preco: 85 }] },
      { re: /\b(marmit\w*|quentinha\w*)\b/, seg: 'restaurante', noun: 'marmitaria', g: 'f', emoji: '🍱', exemplo: 'Marmitaria Sabor Caseiro',
        catalogo: [{ nome: 'Marmita executiva', preco: 22 }, { nome: 'Marmita fitness', preco: 24 }, { nome: 'Feijoada (sábado)', preco: 32 }] },
      { re: /\b(churrasc\w*)\b/, seg: 'restaurante', noun: 'churrascaria', g: 'f', emoji: '🥩', exemplo: 'Churrascaria Brasa Viva',
        catalogo: [{ nome: 'Rodízio completo', preco: 89 }, { nome: 'Picanha na chapa', preco: 98 }, { nome: 'Espeto misto', preco: 45 }] },
      { re: /\b(lanchonete|lanches?)\b/, seg: 'restaurante', noun: 'lanchonete', g: 'f', emoji: '🥪', exemplo: 'Lanchonete Central',
        catalogo: [{ nome: 'X-tudo', preco: 32 }, { nome: 'Misto quente', preco: 14 }, { nome: 'Açaí de 500 ml', preco: 22 }] },
      { re: /\b(bar|boteco|choperia|pub|cervejaria)\b/, seg: 'restaurante', noun: 'bar', g: 'm', emoji: '🍺', exemplo: 'Bar do Porto',
        catalogo: [{ nome: 'Porção de isca de peixe', preco: 48 }, { nome: 'Porção de fritas', preco: 32 }, { nome: 'Chopp de 500 ml', preco: 16 }] },

      { re: /\b(pet ?shop|petshop|racao)\b/, seg: 'loja', noun: 'pet shop', g: 'm', emoji: '🐶', exemplo: 'Pet Feliz',
        catalogo: [{ nome: 'Ração Premium 15 kg', preco: 219.9 }, { nome: 'Cama pet média', preco: 129.9 }, { nome: 'Kit banho e tosa', preco: 79.9 }],
        sugestoes: ['Tem ração Premium 15 kg?', 'Qual o prazo de entrega?', 'Aceitam Pix?'] },
      { re: /\b(dentist\w*|odonto\w*|dental|ortodont\w*)\b/, seg: 'clinica', noun: 'consultório odontológico', g: 'm', emoji: '🦷', exemplo: 'Clínica Sorriso',
        preco: () => 'A avaliação é gratuita 😁 Limpeza sai *R$ 150* e clareamento a partir de *R$ 600*. Quer agendar uma avaliação?',
        especialidades: 'Fazemos limpeza, clareamento, restauração, implante e ortodontia 😁' },
      { re: /\b(veterin\w*|vet|animais|cachorro\w*|gato\w*)\b/, seg: 'clinica', noun: 'clínica veterinária', g: 'f', emoji: '🐾', exemplo: 'Clínica Vet Amigo',
        preco: () => 'A consulta é *R$ 150* e a vacina V10 sai *R$ 90* 🐾 Quer agendar?',
        especialidades: 'Atendemos cães e gatos: consultas, vacinas, exames e cirurgias 🐾' },
      { re: /\b(fisio\w*|pilates|rpg)\b/, seg: 'clinica', noun: 'clínica de fisioterapia', g: 'f', emoji: '💪', exemplo: 'Clínica Movimento',
        preco: () => 'A sessão avulsa sai *R$ 120*, e o pacote com 10 sessões, *R$ 1.000*. Quer agendar uma avaliação?',
        especialidades: 'Atendemos ortopedia, pós-operatório, pilates clínico e RPG.' },
      { re: /\b(psicolog\w*|terapia|terapeuta|psicanal\w*)\b/, seg: 'clinica', noun: 'consultório de psicologia', g: 'm', emoji: '🧠', exemplo: 'Espaço Escuta',
        prof: { nome: 'Dra. Ana', g: 'f' },
        preco: () => 'A sessão é *R$ 160*, com 50 minutos. Atendemos presencial e online. Quer agendar a primeira conversa?',
        especialidades: 'Atendemos adultos e adolescentes, presencial e online.' },
      { re: /\b(nutri\w*)\b/, seg: 'clinica', noun: 'consultório de nutrição', g: 'm', emoji: '🥗', exemplo: 'Consultório Nutri Vida',
        preco: () => 'A consulta é *R$ 200*, com retorno em 30 dias incluso. Quer agendar?',
        especialidades: 'Atendemos emagrecimento, nutrição esportiva e reeducação alimentar 🥗' },
      { re: /\b(estetica|harmoniza\w*|botox|depila\w*|laser)\b/, seg: 'clinica', noun: 'clínica de estética', g: 'f', emoji: '✨', exemplo: 'Clínica Bella Pele',
        preco: () => 'A limpeza de pele sai *R$ 140*, e a drenagem, *R$ 110* ✨ Quer agendar uma avaliação?',
        especialidades: 'Fazemos limpeza de pele, drenagem, depilação a laser e harmonização ✨' },
      { re: /\b(laborat\w*)\b/, seg: 'clinica', noun: 'laboratório', g: 'm', emoji: '🔬', exemplo: 'Laboratório Vida',
        preco: () => 'Os valores dependem do exame. Me manda uma foto do pedido médico que eu te passo na hora 📄 Quer agendar a coleta?',
        especialidades: 'Fazemos exames de sangue, urina, imagem e coleta domiciliar 🔬' },
      { re: /\b(medic\w*|clinica\w*|consultorio\w*|saude|pediatr\w*|dermato\w*|cardio\w*|gineco\w*|oftalmo\w*|ortoped\w*)\b/, seg: 'clinica' },

      { re: /\b(roupa\w*|moda|boutique|vestuario|confec\w*|vestido\w*|jeans|brecho)\b/, seg: 'loja', noun: 'loja de roupas', g: 'f', emoji: '👗', exemplo: 'Loja Bossa',
        catalogo: [{ nome: 'Jaqueta jeans', preco: 189.9, tam: 'roupa', cores: ['azul-claro', 'azul-escuro'] }, { nome: 'Vestido midi', preco: 159.9, tam: 'roupa', cores: ['preto', 'verde'] }, { nome: 'Camiseta básica', preco: 59.9, tam: 'roupa', cores: ['branco', 'preto'] }],
        sugestoes: ['Tem essa jaqueta jeans no M?', 'Qual o prazo de entrega?', 'Aceitam Pix?'] },
      { re: /\b(calcad\w*|sapat\w*|tenis|sandalia\w*|chinel\w*)\b/, seg: 'loja', noun: 'loja de calçados', g: 'f', emoji: '👟', exemplo: 'Loja Passo Certo',
        catalogo: [{ nome: 'Tênis Urban', preco: 249.9, tam: 'calcado', cores: ['preto', 'branco'] }, { nome: 'Sandália Verão', preco: 119.9, tam: 'calcado', cores: ['caramelo', 'preto'] }, { nome: 'Bota Couro', preco: 329.9, tam: 'calcado', cores: ['marrom'] }],
        sugestoes: ['Tem esse tênis no 39?', 'Qual o prazo de entrega?', 'Aceitam Pix?'] },
      { re: /\b(otica\w*|oculos|lentes?)\b/, seg: 'loja', noun: 'ótica', g: 'f', emoji: '👓', exemplo: 'Ótica Visão',
        catalogo: [{ nome: 'Armação Aurora', preco: 389, cores: ['preto', 'tartaruga'] }, { nome: 'Óculos de sol Aviador', preco: 299 }, { nome: 'Lentes multifocais', preco: 890 }],
        sugestoes: ['Tem a armação Aurora?', 'Fazem entrega?', 'Aceitam Pix?'] },
      { re: /\b(farmacia|drogaria|remedio\w*)\b/, seg: 'loja', noun: 'farmácia', g: 'f', emoji: '💊', exemplo: 'Farmácia Bem Estar',
        catalogo: [{ nome: 'Protetor solar FPS 50', preco: 59.9 }, { nome: 'Vitamina C 1 g', preco: 34.9 }, { nome: 'Kit primeiros socorros', preco: 49.9 }],
        sugestoes: ['Tem protetor solar FPS 50?', 'Vocês entregam?', 'Aceitam Pix?'] },
      { re: /\b(joalheria|joia\w*|semijoia\w*|bijuteria\w*)\b/, seg: 'loja', noun: 'joalheria', g: 'f', emoji: '💍', exemplo: 'Joalheria Brilho',
        catalogo: [{ nome: 'Brinco de prata', preco: 149 }, { nome: 'Colar ponto de luz', preco: 289 }, { nome: 'Aliança de ouro 18k', preco: 1290 }],
        sugestoes: ['Tem brinco de prata?', 'Qual o prazo de entrega?', 'Aceitam Pix?'] },
      { re: /\b(movei\w*|moveis|decora\w*|colch\w*)\b/, seg: 'loja', noun: 'loja de móveis', g: 'f', emoji: '🛋️', exemplo: 'Casa & Forma',
        catalogo: [{ nome: 'Sofá retrátil 3 lugares', preco: 2490 }, { nome: 'Mesa de jantar 6 lugares', preco: 1890 }, { nome: 'Poltrona Lina', preco: 890 }],
        sugestoes: ['Tem o sofá retrátil?', 'Qual o prazo de entrega?', 'Parcelam no cartão?'] },
      { re: /\b(mercad\w*|supermercad\w*|hortifruti|emporio|acougue|conveniencia)\b/, seg: 'loja', noun: 'mercado', g: 'm', emoji: '🛒', exemplo: 'Mercado Bom Preço',
        catalogo: [{ nome: 'Cesta básica completa', preco: 189.9 }, { nome: 'Kit churrasco', preco: 149.9 }, { nome: 'Caixa de frutas da estação', preco: 59.9 }],
        sugestoes: ['Tem cesta básica?', 'Vocês entregam?', 'Aceitam Pix?'] },
      { re: /\b(floricult\w*|flores|buque\w*)\b/, seg: 'loja', noun: 'floricultura', g: 'f', emoji: '💐', exemplo: 'Floricultura Flor de Lis',
        catalogo: [{ nome: 'Buquê de rosas', preco: 129 }, { nome: 'Arranjo de orquídea', preco: 159 }, { nome: 'Cesta de café com flores', preco: 219 }],
        sugestoes: ['Tem buquê de rosas?', 'Entregam hoje?', 'Aceitam Pix?'] },
      { re: /\b(cosmetic\w*|perfum\w*|maquiagem|skincare)\b/, seg: 'loja', noun: 'perfumaria', g: 'f', emoji: '💄', exemplo: 'Perfumaria Bella',
        catalogo: [{ nome: 'Kit skincare', preco: 149.9 }, { nome: 'Perfume Floral 100 ml', preco: 289 }, { nome: 'Base líquida', preco: 79.9 }],
        sugestoes: ['Tem o kit skincare?', 'Qual o prazo de entrega?', 'Aceitam Pix?'] },
      { re: /\b(papelaria|livraria|livros?)\b/, seg: 'loja', noun: 'papelaria', g: 'f', emoji: '✏️', exemplo: 'Papelaria Ponto',
        catalogo: [{ nome: 'Kit escolar completo', preco: 99.9 }, { nome: 'Agenda 2027', preco: 49.9 }, { nome: 'Caneta gel (caixa)', preco: 39.9 }],
        sugestoes: ['Tem kit escolar?', 'Vocês entregam?', 'Aceitam Pix?'] },
      { re: /\b(eletron\w*|celular\w*|informatica|games?|acessorios)\b/, seg: 'loja', noun: 'loja de eletrônicos', g: 'f', emoji: '📱', exemplo: 'Loja Tech',
        catalogo: [{ nome: 'Fone bluetooth', preco: 199.9, cores: ['preto', 'branco'] }, { nome: 'Carregador turbo', preco: 89.9 }, { nome: 'Capinha antichoque', preco: 49.9 }],
        sugestoes: ['Tem fone bluetooth?', 'Qual o prazo de entrega?', 'Aceitam Pix?'] },
      { re: /\b(loja\w*|e ?commerce|ecommerce|varejo|vendo|revend\w*)\b/, seg: 'loja' },

      { re: /\b(barbe\w*|barba)\b/, seg: 'salao', noun: 'barbearia', g: 'f', emoji: '💈', exemplo: 'Barbearia Navalha', heart: '💈',
        prof: { nome: 'Rafa', g: 'm' },
        catalogo: [{ nome: 'Corte', preco: 45 }, { nome: 'Barba', preco: 35 }, { nome: 'Corte + barba', preco: 70, keys: ['corte e barba', 'barba e corte', 'corte barba'] }, { nome: 'Sobrancelha', preco: 15 }],
        sugestoes: ['Tem horário amanhã de manhã?', 'Quanto custa corte e barba?', 'Vocês abrem sábado?'] },
      { re: /\b(manicure|pedicure|esmalteria|unha\w*|nail\w*)\b/, seg: 'salao', noun: 'esmalteria', g: 'f', emoji: '💅', exemplo: 'Esmalteria Rosé',
        prof: { nome: 'Bia', g: 'f' },
        catalogo: [{ nome: 'Mão', preco: 35 }, { nome: 'Pé', preco: 40, keys: ['pe'] }, { nome: 'Pé e mão', preco: 70, keys: ['pe e mao', 'mao e pe'] }, { nome: 'Alongamento em gel', preco: 150 }],
        sugestoes: ['Tem horário amanhã de manhã?', 'Quanto custa pé e mão?', 'Vocês abrem sábado?'] },
      { re: /\b(sobrancelha\w*|cilios|lash\w*)\b/, seg: 'salao', noun: 'estúdio de sobrancelhas', g: 'm', emoji: '✨', exemplo: 'Studio Olhar',
        prof: { nome: 'Ju', g: 'f' },
        catalogo: [{ nome: 'Design de sobrancelha', preco: 45 }, { nome: 'Henna', preco: 55 }, { nome: 'Extensão de cílios', preco: 160 }],
        sugestoes: ['Tem horário amanhã de manhã?', 'Quanto custa a henna?', 'Vocês abrem sábado?'] },
      { re: /\b(tattoo\w*|tatuag\w*|piercing\w*)\b/, seg: 'salao', noun: 'estúdio de tatuagem', g: 'm', emoji: '🖋️', exemplo: 'Estúdio Tinta Preta', heart: '🖤',
        prof: { nome: 'Léo', g: 'm' },
        catalogo: [{ nome: 'Tattoo pequena', preco: 250 }, { nome: 'Tattoo média', preco: 600 }, { nome: 'Piercing', preco: 90 }],
        sugestoes: ['Tem horário amanhã de manhã?', 'Quanto custa uma tattoo pequena?', 'Vocês abrem sábado?'] },
      { re: /\b(spa|massag\w*)\b/, seg: 'salao', noun: 'spa', g: 'm', emoji: '🧖', exemplo: 'Spa Essência',
        catalogo: [{ nome: 'Massagem relaxante', preco: 150 }, { nome: 'Drenagem linfática', preco: 130 }, { nome: 'Day spa', preco: 390 }],
        sugestoes: ['Tem horário amanhã de manhã?', 'Quanto custa a massagem?', 'Vocês abrem sábado?'] },
      { re: /\b(salao|saloes|cabelo\w*|cabeleireir\w*|beleza|hair|escova|progressiva)\b/, seg: 'salao' },

      { re: /\b(funilaria|lanternagem|pintura)\b/, seg: 'oficina', noun: 'funilaria', g: 'f', emoji: '🚗', exemplo: 'Funilaria Rota' },
      { re: /\b(borracharia|pneu\w*)\b/, seg: 'oficina', noun: 'borracharia', g: 'f', emoji: '🛞', exemplo: 'Borracharia Roda Viva' },
      { re: /\b(lava ?jato|lava ?rapido|lavagem|polimento)\b/, seg: 'oficina', noun: 'lava-jato', g: 'm', emoji: '🚿', exemplo: 'Lava-Jato Brilho' },
      { re: /\b(motos?|motocicleta\w*)\b/, seg: 'oficina', noun: 'oficina de motos', g: 'f', emoji: '🏍️', exemplo: 'Moto Center Rota' },
      { re: /\b(oficina\w*|mecanic\w*|auto ?center|autocenter|carro\w*|automot\w*|retifica|auto ?eletrica)\b/, seg: 'oficina' },

      { re: /\b(imobiliaria\w*|imove\w*|imovel|corretor\w*|corretag\w*|aluguel|alugueis|loteamento|incorporadora|construtora)\b/, seg: 'imobiliaria' },

      { re: /\b(academia\w*|crossfit|personal)\b/, seg: 'outro', noun: 'academia', g: 'f', emoji: '🏋️', exemplo: 'Academia Força', rotulo: 'academia' },
      { re: /\b(escola\w*|curso\w*|idioma\w*|ingles|aulas?|reforco)\b/, seg: 'outro', noun: 'escola', g: 'f', emoji: '📚', exemplo: 'Escola Saber', rotulo: 'escola' },
      { re: /\b(contab\w*|contador\w*)\b/, seg: 'outro', noun: 'escritório de contabilidade', g: 'm', emoji: '📊', exemplo: 'Escritório Conta Certa', rotulo: 'contabilidade' },
      { re: /\b(advoga\w*|advocacia|juridic\w*)\b/, seg: 'outro', noun: 'escritório de advocacia', g: 'm', emoji: '⚖️', exemplo: 'Escritório Silva Advocacia', rotulo: 'advocacia' },
    ],
  };
})();
