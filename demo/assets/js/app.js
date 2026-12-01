/* =========================================================================
   PALACIO SYSTEMS · Demonstração conversacional — MOTOR
   Os textos estão em roteiro.js. Aqui fica só a lógica da conversa.
   ========================================================================= */
(function () {
  'use strict';

  const CFG = window.PALACIO_CONFIG || {};
  const R = window.ROTEIRO;
  if (!R) return;
  const { brl, cap, tabela } = R.util;
  const TX = R.textos;

  /* ---------------------------------------------------------------- tempo */
  const params = new URLSearchParams(location.search);
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const SPEED = params.has('rapido') ? 0.03 : reduce ? 0.6 : 1;
  const T = (ms) => Math.round(ms * SPEED);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const typingMs = (txt) => Math.min(1700, Math.max(520, 340 + txt.length * 15));

  /* ---------------------------------------------------------------- texto */
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9:\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (s) => esc(s).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  const pad = (n) => String(n).padStart(2, '0');
  const hhmm = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const minuscula = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  const RX = {
    humano: /\b(atendente|humano|humana|pessoa de verdade|gerente)\b|\bfalar com (alguem|uma pessoa|um atendente|uma atendente|o dono|a dona|o responsavel|a responsavel)\b/,
    robo: /\b(robo|bot|chatbot|inteligencia artificial|chatgpt|gpt)\b|\bvoce e (real|humano|humana|uma pessoa|gente|ia|um robo)\b|\be (uma )?ia\b/,
    tchau: /\b(obrigad\w*|valeu|vlw|brigad\w*|tchau|ate mais|ate logo|era so isso|so isso|nada mais|falou)\b/,
    oi: /^(oi+e*|ola+|opa|e ai|eai|bom dia|boa tarde|boa noite|hey|hello|salve|alo)( tudo (bem|bom|certo|joia))?$/,
    sim: /^(sim|s|ss|claro|pode|bora|ok|okay|beleza|blz|show|isso|por favor|pfv|com certeza|manda|fechado|perfeito|otimo|uhum|aham|yes|vamos|demorou|quero)\b/,
    nao: /^(nao|n|agora nao|nem|depois)\b/,
    pensar: /\b(vou pensar|depois eu vejo|vejo depois|talvez depois|mais pra frente)\b/,
    funcionamento: /\b(abre|abrem|abrir|fecha|fecham|aberto|aberta|abertos|funcionam|funcionamento|expediente|feriado)\b|\bfunciona (no|na|nos|nas|aos|de|hoje|amanha|sabado|domingo|feriado|ate|que horas)\b/,
    endereco: /\b(endereco|onde fica|onde ficam|onde voces|localiza\w*|como chego|como chegar|bairro|mapa|estacionamento)\b/,
    pagamento: /\b(pix|cartao|cartoes|parcel\w*|dinheiro|boleto|pagamento|credito|debito|vale)\b/,
    pergunta: /\?/,
  };

  /* ---------------------------------------------------------------- DOM */
  const $ = (s) => document.querySelector(s);
  const log = $('#log');
  const scroller = $('#scroller');
  const tray = $('#replies');
  const form = $('#composer');
  const input = $('#msg');
  const H = { root: $('#chat-hd'), avatar: $('#hd-avatar'), name: $('#hd-name'), status: $('#hd-status'), tag: $('#hd-tag'), sair: $('#hd-sair') };
  const LOGO = 'assets/img/logo-icon.svg';
  const finePointer = !!(window.matchMedia && matchMedia('(pointer: fine)').matches);

  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* ---------------------------------------------------------------- estado */
  let SEG = null;
  const st = {
    mode: 'palacio', typing: false,
    nome: '', ref: null, cliente: '', imovel: null, item: null,
    t0: 0, t1: 0, msgs: 0, counting: false, turns: 0, misses: 0,
    goal: null, afterGoal: false, lastOffer: null, nextChips: null, usadas: new Set(), encerrar: false,
    viuBastidores: false, linkChip: false,
  };

  /* ---------------------------------------------------------------- analytics (opcional) */
  function track(ev, data = {}) {
    try {
      const name = 'demo_' + ev;
      if (Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({ event: name }, data));
      if (typeof window.gtag === 'function') window.gtag('event', name, data);
      if (typeof window.fbq === 'function') window.fbq('trackCustom', name, data);
    } catch (e) { /* sem analytics configurado */ }
  }

  /* ---------------------------------------------------------------- WhatsApp */
  function waLink(texto) {
    const num = String(CFG.whatsapp || '').replace(/\D/g, '');
    return `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;
  }
  const waDireto = () => waLink(CFG.mensagemDireta || 'Oi!');
  function resumo() {
    const o = st.ref ? st.ref.o : '';
    const negocio = SEG.key === 'outro' || norm(o).includes(norm(SEG.noun)) ? o : `${o} (${SEG.noun})`;
    return { cliente: st.cliente, negocio, ramo: SEG.rotulo, resultado: st.goal || '' };
  }
  const waFinal = () => waLink(CFG.mensagemFinal ? CFG.mensagemFinal(resumo()) : CFG.mensagemDireta || 'Oi!');

  document.querySelectorAll('[data-wa-direct]').forEach((a) => {
    a.href = waDireto();
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', () => track('whatsapp', { origem: 'direto' }));
  });
  if (!String(CFG.whatsapp || '').replace(/\D/g, '')) {
    console.warn('[Palacio] Preencha PALACIO_CONFIG.whatsapp em assets/js/roteiro.js para os botões abrirem o seu WhatsApp.');
  }

  /* ---------------------------------------------------------------- render */
  function scrollEnd() {
    requestAnimationFrame(() => scroller.scrollTo({ top: scroller.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }));
  }
  let typingEl = null;
  function addNode(node) {
    if (typingEl && node !== typingEl) log.insertBefore(node, typingEl);
    else log.appendChild(node);
    scrollEnd();
    return node;
  }
  const lastReal = () => {
    let l = log.lastElementChild;
    if (l && l === typingEl) l = l.previousElementSibling;
    return l;
  };

  function setStatus() {
    // o trecho .st-extra some em telas estreitas (ver style.css)
    H.status.innerHTML = st.typing ? 'digitando…'
      : st.mode === 'biz' ? 'online<span class="st-extra"> · responde na hora</span>'
      : 'simulação guiada<span class="st-extra"> · online</span>';
  }
  function setTyping(on) {
    st.typing = on;
    if (on && !typingEl) {
      const l = lastReal();
      typingEl = el('div', 'msg agent typing' + (l && l.classList.contains('agent') ? ' cont' : ''),
        '<div class="bubble"><i></i><i></i><i></i></div>');
      typingEl.setAttribute('aria-hidden', 'true');
      log.appendChild(typingEl);
      scrollEnd();
    }
    if (!on && typingEl) { typingEl.remove(); typingEl = null; }
    H.root.classList.toggle('is-typing', on);
    setStatus();
  }

  function addAgent(text) {
    const l = lastReal();
    const cont = l && l.classList.contains('agent');
    if (st.counting) st.msgs++;
    return addNode(el('div', 'msg agent' + (cont ? ' cont' : ''),
      `<div class="bubble">${fmt(text)}<span class="meta"><time>${hhmm()}</time></span></div>`));
  }
  const TICKS = '<svg class="ticks" viewBox="0 0 18 11" aria-hidden="true"><path d="M1.2 6.1l3 3L10.8 2.4M6.6 9.1l6.7-6.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function addUser(text) {
    const l = lastReal();
    const cont = l && l.classList.contains('user');
    if (st.counting) st.msgs++;
    addNode(el('div', 'msg user unread' + (cont ? ' cont' : ''),
      `<div class="bubble">${esc(text)}<span class="meta"><time>${hhmm()}</time>${TICKS}</span></div>`));
  }
  function addDivider(text) {
    const d = el('div', 'divider', `<span>${esc(text)}</span>`);
    d.setAttribute('role', 'separator');
    addNode(d);
  }
  const addNote = (text) => addNode(el('p', 'note', fmt(text)));

  async function markRead() {
    const un = log.querySelectorAll('.msg.user.unread');
    if (!un.length) return;
    await sleep(T(420));
    un.forEach((u) => { u.classList.remove('unread'); u.classList.add('read'); });
  }

  async function say(text, opts = {}) {
    await markRead();
    setTyping(true);
    await sleep(T(typingMs(text) * (opts.slow || 1)));
    setTyping(false);
    addAgent(text);
    await sleep(T(260));
  }
  const palacio = (t) => say(t);
  async function biz(fala) {
    for (const f of Array.isArray(fala) ? fala : [fala]) await say(f);
  }

  /* ---------------------------------------------------------------- respostas rápidas */
  const toChip = (c) => (typeof c === 'string' ? { label: c } : c);
  function renderChips(chips) {
    tray.innerHTML = '';
    chips.forEach((c, i) => {
      let b;
      if (c.href) {
        b = el('a', 'chip link');
        b.href = c.href;
        b.target = '_blank';
        b.rel = 'noopener';
        b.addEventListener('click', () => track('whatsapp', { origem: 'atalho' }));
      } else {
        b = el('button', 'chip' + (c.ghost ? ' ghost' : '') + (c.destaque ? ' strong' : ''));
        b.type = 'button';
        b.addEventListener('click', () => receive(c.texto || c.label, c.meta || {}));
      }
      b.textContent = c.label;
      b.style.animationDelay = `${i * 45}ms`;
      tray.appendChild(b);
    });
    tray.scrollLeft = 0;
    fadeChips();
    requestAnimationFrame(fadeChips);
    scrollEnd();
  }
  const clearChips = () => { tray.innerHTML = ''; };

  // No celular as sugestões ficam numa linha que rola para o lado; o degradê
  // na borda direita indica que tem mais e some quando chega ao fim.
  function fadeChips() {
    tray.classList.toggle('fim', tray.scrollLeft + tray.clientWidth >= tray.scrollWidth - 4);
  }
  tray.addEventListener('scroll', fadeChips, { passive: true });

  /* ---------------------------------------------------------------- entrada do visitante */
  const inbox = [];
  let waiter = null;
  const FIM = { fim: true }; // sinal para encerrar a simulação de qualquer ponto de um fluxo

  async function ask(chips, placeholder, opts) {
    const m = await esperarResposta(chips, placeholder, opts);
    if (m.meta && m.meta.acao === 'encerrar' && st.mode === 'biz') {
      st.encerrar = true;
      throw FIM;
    }
    return m;
  }

  function esperarResposta(chips = [], placeholder, opts = {}) {
    input.placeholder = placeholder || 'Escreva uma mensagem…';
    if (inbox.length) { clearChips(); return Promise.resolve(inbox.shift()); }
    const extra = st.linkChip ? [{ label: 'Falar com a equipe', href: waDireto() }] : [];
    st.linkChip = false;
    renderChips(chips.map(toChip).concat(extra));
    if (opts.attn) { input.classList.remove('attn'); void input.offsetWidth; input.classList.add('attn'); }
    if (opts.focus && finePointer) input.focus({ preventScroll: true });
    document.body.dataset.aguardando = '1';
    return new Promise((res) => { waiter = res; });
  }

  function receive(text, meta = {}) {
    text = String(text).trim().slice(0, 160);
    if (!text) return;
    addUser(text);
    clearChips();
    input.classList.remove('attn');
    document.body.dataset.aguardando = '0';
    const m = { text, meta, n: norm(text) };
    if (waiter) { const w = waiter; waiter = null; w(m); } else inbox.push(m);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = input.value;
    input.value = '';
    receive(t);
  });

  H.sair.addEventListener('click', () => {
    if (st.mode !== 'biz') return;
    H.sair.hidden = true;
    receive('Encerrar teste', { acao: 'encerrar' });
  });

  /* ---------------------------------------------------------------- cartões */
  function addTiles() {
    const keys = ['restaurante', 'clinica', 'loja', 'salao', 'oficina', 'imobiliaria', 'outro'];
    const card = el('div', 'tiles');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', 'Escolha o seu ramo');
    keys.forEach((k) => {
      const s = R.segmentos[k];
      const b = el('button', 'tile' + (k === 'outro' ? ' wide' : ''),
        `<span class="em" aria-hidden="true">${s.emoji}</span><span>${esc(s.rotulo)}</span>`);
      b.type = 'button';
      b.dataset.seg = k;
      b.addEventListener('click', () => {
        if (card.classList.contains('done')) return;
        marcarTile(card, k);
        receive(`${s.emoji} ${s.rotulo}`, { seg: k });
      });
      card.appendChild(b);
    });
    return addNode(card);
  }
  function marcarTile(card, key) {
    if (!card) return;
    card.classList.add('done');
    card.querySelectorAll('.tile').forEach((t) => {
      t.disabled = true;
      t.classList.toggle('sel', t.dataset.seg === key);
    });
  }

  async function checklist(titulo, itens, opts = {}) {
    const card = el('div', 'card checklist ' + (opts.setup ? 'setup' : 'backstage'));
    card.innerHTML =
      `<div class="card-hd"><i class="pulse" aria-hidden="true"></i><span>${esc(titulo)}</span><time>${hhmm()}</time></div>` +
      (opts.sub ? `<p class="card-sub">${esc(opts.sub)}</p>` : '') +
      '<ul class="checks"></ul>' +
      (opts.setup ? '<div class="bar" aria-hidden="true"><i></i></div>' : '');
    addNode(card);
    const ul = card.querySelector('.checks');
    const bar = card.querySelector('.bar i');
    for (let i = 0; i < itens.length; i++) {
      const li = el('li', 'pending', `<i class="ic" aria-hidden="true"></i><span>${esc(itens[i])}</span>`);
      ul.appendChild(li);
      scrollEnd();
      await sleep(T(opts.setup ? 560 : 430));
      li.className = 'done';
      if (bar) bar.style.width = `${((i + 1) / itens.length) * 100}%`;
      await sleep(T(110));
    }
    card.classList.add('complete');
    await sleep(T(350));
  }
  async function bastidores(itens) {
    await markRead();
    await sleep(T(200));
    const first = !st.viuBastidores;
    st.viuBastidores = true;
    await checklist('BASTIDORES', itens, { sub: first ? TX.bastidoresSub : '' });
  }

  function addResultado() {
    const s = Math.max(1, Math.round((st.t1 - st.t0) / 1000));
    const dur = s >= 60 ? `${Math.floor(s / 60)} min ${pad(s % 60)} s` : `${s} s`;
    const card = el('div', 'card result');
    card.innerHTML = `
      <div class="card-hd"><span>RESULTADO DA SIMULAÇÃO</span><time>${hhmm()}</time></div>
      <dl>
        <div><dt>Negócio</dt><dd>${esc(st.nome)}</dd></div>
        <div><dt>Ramo</dt><dd>${esc(cap(SEG.rotulo))}</dd></div>
        <div><dt>Mensagens trocadas</dt><dd>${st.msgs}</dd></div>
        <div><dt>Duração</dt><dd>${dur}</dd></div>
        <div><dt>Resultado</dt><dd>${esc(st.goal || 'Dúvidas respondidas')} <b class="ok" aria-hidden="true">✓</b></dd></div>
      </dl>
      <div class="zero"><strong>0</strong><span>pessoas da equipe envolvidas<small>SEM CONTRATAR NINGUÉM.</small></span></div>`;
    addNode(card);
  }
  function addCTA() {
    const card = el('div', 'cta');
    card.innerHTML =
      `<a class="btn-cta" href="${esc(waFinal())}" target="_blank" rel="noopener">Quero meu agente <span aria-hidden="true">→</span></a>` +
      '<p class="cta-note">DEMONSTRAÇÃO COMPLETA GRÁTIS · NO WHATSAPP</p>';
    card.querySelector('a').addEventListener('click', () => track('whatsapp', { origem: 'fim', ramo: SEG.key }));
    addNode(card);
  }

  /* ---------------------------------------------------------------- cabeçalho */
  function iniciais(nome) {
    const w = nome.split(/\s+/).filter((x) => x && !/^(d[aeo]s?|e|&|-|\+)$/i.test(x));
    return (w.slice(0, 2).map((x) => x.charAt(0)).join('') || nome.charAt(0)).toUpperCase();
  }
  function setHeader(mode) {
    st.mode = mode;
    H.root.classList.remove('swap');
    void H.root.offsetWidth;
    H.root.classList.add('swap');
    if (mode === 'biz') {
      H.avatar.className = 'avatar biz';
      H.avatar.innerHTML = `<span class="ini">${esc(iniciais(st.nome))}</span><span class="badge" aria-hidden="true">${SEG.emoji}</span>`;
      H.name.textContent = st.nome;
      H.tag.hidden = true;
      H.sair.hidden = false;
    } else {
      H.avatar.className = 'avatar';
      H.avatar.innerHTML = `<img src="${LOGO}" alt="" width="24" height="30">`;
      H.name.textContent = 'Palacio Systems';
      H.tag.hidden = false;
      H.sair.hidden = true;
    }
    setStatus();
  }
  const etapa = (n) => { document.body.dataset.etapa = String(n); };

  /* ---------------------------------------------------------------- dados do negócio */
  function montarSegmento(key, sub) {
    const base = R.segmentos[key];
    const s = Object.assign({}, base, sub || {});
    delete s.re;
    delete s.seg;
    s.key = key;
    s.rotulo = (sub && (sub.rotulo || sub.noun)) || base.rotulo;
    if (!s.heart) s.heart = '💙';
    if (key === 'loja' && sub && sub.catalogo && !sub.sugestoes) {
      s.sugestoes = [`Tem ${s.catalogo[0].nome}?`, 'Qual o prazo de entrega?', 'Aceitam Pix?'];
    }
    return s;
  }
  function refNegocio(nome) {
    const w = norm(nome).split(' ')[0] || '';
    let g = R.generoNomes[w];
    if (!g && w && w === norm(SEG.noun).split(' ')[0]) g = SEG.g;
    if (!g && SEG.key === 'outro') g = /a$/.test(w) ? 'f' : 'm';
    if (g) return { de: `${g === 'f' ? 'da' : 'do'} ${nome}`, o: `${g === 'f' ? 'a' : 'o'} ${nome}` };
    return { de: `${SEG.g === 'f' ? 'da' : 'do'} ${SEG.noun} ${nome}`, o: `${SEG.g === 'f' ? 'a' : 'o'} ${SEG.noun} ${nome}` };
  }
  function proximoDia(dias, hojeAte) {
    const now = new Date();
    const d0 = now.getDay();
    const start = hojeAte != null && now.getHours() < hojeAte ? 0 : 1;
    for (let i = start; i < 8; i++) {
      const d = (d0 + i) % 7;
      if (!dias.includes(d)) continue;
      if (i === 0) return { txt: 'hoje', Txt: 'Hoje', i };
      if (i === 1) return { txt: 'amanhã', Txt: 'Amanhã', i };
      const prep = d === 0 || d === 6 ? 'no' : 'na';
      return { txt: `${prep} ${DIAS[d]}`, Txt: `${cap(prep)} ${DIAS[d]}`, i };
    }
    return { txt: 'amanhã', Txt: 'Amanhã', i: 1 };
  }
  function B(opts = {}) {
    const dia = proximoDia(SEG.dias || [1, 2, 3, 4, 5], opts.hoje ? SEG.hojeAte : null);
    const p = SEG.prof;
    return {
      nome: st.nome, de: st.ref.de, o: st.ref.o, noun: SEG.noun,
      dia: dia.txt, Dia: dia.Txt, diaI: dia.i,
      cliente: st.cliente, cli: st.cliente ? `, ${st.cliente}` : '',
      emNome: st.cliente ? `em nome de ${st.cliente}` : 'no seu nome',
      prof: p ? `${p.g === 'm' ? 'o' : 'a'} ${p.nome}` : '',
      profDe: p ? `${p.g === 'm' ? 'do' : 'da'} ${p.nome}` : '',
      imovel: st.imovel, servico: st.item ? st.item.nome : '',
    };
  }

  /* ---------------------------------------------------------------- leitura do que o visitante escreveu */
  const STOP = new Set(['com', 'de', 'do', 'da', 'dos', 'das', 'ao', 'aos', 'em', 'no', 'na', 'kg', 'ml']);
  function acharItem(n, cat) {
    if (!cat) return null;
    let best = null;
    let score = 0;
    for (const it of cat) {
      let s = 0;
      for (const k of (it.keys || []).concat([norm(it.nome)])) {
        if (k && new RegExp(`\\b${k}\\b`).test(n)) s = Math.max(s, k.split(' ').length + 1);
      }
      if (!s) {
        for (const w of norm(it.nome).split(' ')) {
          if (w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w) && new RegExp(`\\b${w}\\b`).test(n)) s += 1;
        }
      }
      if (s > score) { score = s; best = it; }
    }
    return best;
  }
  function parseSlot(n, slots, estrito) {
    const nums = [...n.matchAll(/\b(\d{1,2})(?:\s?h\s?|:)?(\d{2})?\b/g)].map((x) => ({ h: +x[1], m: x[2] ? +x[2] : null }));
    for (const x of nums) {
      for (const s of slots) {
        const p = s.match(/(\d{1,2})h?(\d{2})?/);
        if (p && +p[1] === x.h && (x.m === null || x.m === +(p[2] || 0))) return s;
      }
    }
    if (/\b(primeir\w*|mais cedo|cedinho)\b/.test(n)) return slots[0];
    if (/\b(o segundo|a segunda opcao|ultim\w*|mais tarde|o outro|a outra)\b/.test(n)) return slots[1];
    if (!estrito && (RX.sim.test(n) || /\b(qualquer|tanto faz)\b/.test(n))) return slots[0];
    return null;
  }
  function parsePessoas(n) {
    const w = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, dez: 10 };
    let m = n.match(/\b(\d{1,2})\s*(pessoas?|lugares?|pax|adultos?)\b/);
    if (m) return +m[1];
    m = n.match(/\b(um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|dez)\s*(pessoas?|lugares?|adultos?)\b/);
    if (m) return w[m[1]];
    if (/\bcasal\b/.test(n)) return 2;
    m = n.match(/\b(?:pra|para|p)\s*(\d{1,2})\b(?!\s*(h|:))/);
    if (m && +m[1] > 0 && +m[1] <= 30) return +m[1];
    m = n.match(/^(\d{1,2})$/);
    if (m && +m[1] > 0 && +m[1] <= 30) return +m[1];
    return null;
  }
  function parseNome(raw) {
    const n = norm(raw);
    if (RX.pergunta.test(raw) || RX.tchau.test(n) || RX.sim.test(n) || RX.nao.test(n) || RX.oi.test(n)) return '';
    if (/^(eu|voce|teste|nada|ninguem|qualquer|qualquer um|tanto faz|nenhum)$/.test(n)) return '';
    let s = raw.trim().replace(/[.!,;:"'“”]+/g, ' ').trim();
    s = s.replace(/^(oi|ol[aá])\s+/i, '');
    s = s.replace(/^(meu nome [ée]|me chamo|pode (ser|colocar)( no nome d[eoa]| em nome d[eoa])?|em nome d[eoa]|no nome d[eoa]|nome|[ée]|sou( o| a)?|eu sou( o| a)?|aqui [ée]( o| a)?)\s+/i, '');
    const w = s.split(/\s+/).filter(Boolean);
    if (!w.length || w.length > 4 || /\d/.test(s)) return '';
    const parts = [w[0]];
    if (w[1] && !/^(d[aeo]s?|e)$/i.test(w[1])) parts.push(w[1]);
    return parts.map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join(' ').slice(0, 24);
  }
  function limparNomeNegocio(raw) {
    let t = raw.trim().replace(/^["'“”‘’]+|["'“”‘’.!]+$/g, '').trim();
    t = t.replace(/^((o )?nome [ée]|se chama|chama-se|chama|[ée])\s+/i, '').trim().slice(0, 40).trim();
    if (!t) return '';
    if (t === t.toLowerCase()) {
      t = t.split(/\s+/).map((x, i) => (i > 0 && /^(d[aeo]s?|e)$/.test(x) ? x : x.charAt(0).toUpperCase() + x.slice(1))).join(' ');
    }
    return t;
  }
  function detectarRamo(n) {
    for (const sub of R.subtipos) if (sub.re.test(n)) return sub;
    return null;
  }
  function ramoLivre(raw) {
    let t = raw.trim().replace(/[.!?…]+$/g, '').trim();
    t = t.replace(/^(eu\s+)?(tenho|sou don[oa] d[eoa]s?|sou do ramo d[eoa]s?|trabalho (com|em|no|na)|atuo (com|em|no|na)|meu ramo [ée]|meu neg[oó]cio [ée]|minha empresa [ée]|[ée])\s+/i, '');
    t = t.replace(/^(um|uma|uns|umas|o|a|os|as)\s+/i, '').trim();
    if (!t || t.split(/\s+/).length > 4 || t.length > 40) return '';
    return t.toLowerCase();
  }

  /* ---------------------------------------------------------------- intenções */
  function acharIntent(m) {
    for (const it of SEG.intents || []) {
      if (it.item) { if (acharItem(m.n, SEG.catalogo)) return it; continue; }
      if (it.re && it.re.test(m.n)) return it;
    }
    return null;
  }
  const temIntent = (m) => !!acharIntent(m) || RX.endereco.test(m.n) || RX.funcionamento.test(m.n);
  const outraCoisa = (a) => RX.pergunta.test(a.text) || temIntent(a) || RX.humano.test(a.n) || RX.pagamento.test(a.n);

  async function rodarIntent(it, m) {
    if (it.fluxo) return rodarFluxo(it.fluxo, m);
    await biz(typeof it.fala === 'function' ? it.fala(B(), SEG, m) : it.fala);
    if (it.chips) st.nextChips = typeof it.chips === 'function' ? it.chips(SEG) : it.chips;
    if (it.oferta) st.lastOffer = it.oferta;
  }
  function rodarFluxo(nome, m) {
    const F = {
      agenda: fluxoAgenda, reserva: fluxoReserva, pedido: fluxoPedido, compra: fluxoCompra, busca: fluxoBusca,
      visita: fluxoVisita, avaliacao: fluxoAvaliacao, status: fluxoStatus, oleo: fluxoOleo, plano: fluxoPlano,
      orcamento: fluxoOrcamento, preco: fluxoPreco,
    };
    if (F[nome]) return F[nome](m);
    if (SEG.simples && SEG.simples[nome]) return biz(SEG.simples[nome]);
    return fallback();
  }

  async function responder(m) {
    st.turns++;
    st.usadas.add(m.n);
    const n = m.n;
    if (m.meta.acao === 'encerrar') { st.encerrar = true; return; }
    if (SEG.emergencia && R.emergencia.re.test(n)) { await biz(R.emergencia.fala); st.nextChips = R.emergencia.chips; return; }
    if (RX.humano.test(n)) return handoff();
    if (RX.robo.test(n)) return biz(TX.robo);
    if (RX.tchau.test(n) && !RX.pergunta.test(m.text)) {
      if (st.turns > 1 || st.goal) return despedida();
      return biz(TX.imagina);
    }
    if (RX.oi.test(n)) return biz(TX.oi);
    if (/\bpalacio\b/.test(n)) return biz(TX.sobrePalacio);
    if (st.lastOffer && RX.sim.test(n) && !temIntent(m)) { const f = st.lastOffer; st.lastOffer = null; return rodarFluxo(f, m); }
    if (st.lastOffer && RX.nao.test(n)) { st.lastOffer = null; return biz(TX.tudoBem); }
    st.lastOffer = null;
    if (RX.pensar.test(n)) return biz(TX.pensar);
    if (RX.funcionamento.test(n)) {
      await biz(`${SEG.horario} ${TX.horario24h}`);
      if (SEG.agenda) { st.lastOffer = 'agenda'; st.nextChips = ['Quero agendar um horário']; }
      else if (SEG.reserva) { st.lastOffer = 'reserva'; st.nextChips = ['Quero reservar uma mesa']; }
      return;
    }
    const it = acharIntent(m);
    if (it) { st.misses = 0; return rodarIntent(it, m); }
    if (RX.endereco.test(n)) return fluxoLocal();
    if (RX.pagamento.test(n)) return biz(SEG.pagamento);
    if (st.afterGoal && RX.nao.test(n)) return despedida();
    if (RX.sim.test(n)) return biz(TX.combinado(SEG));
    return fallback();
  }

  async function handoff() {
    await biz(TX.humano);
    await bastidores(TX.humanoBastidores);
    if (!st.goal) st.goal = 'Atendimento transferido';
  }
  async function despedida() {
    await biz(TX.despedida(B(), SEG));
    st.encerrar = true;
  }
  async function fallback() {
    st.misses++;
    await biz(st.misses === 1 ? TX.fallback1(SEG) : TX.fallback2(SEG));
    if (SEG.principal) st.lastOffer = SEG.principal;
    if (SEG.chipsPrincipal) st.nextChips = SEG.chipsPrincipal;
  }
  async function maisAlgo() {
    await biz(TX.maisAlgo);
    st.afterGoal = true;
  }
  function conquista(meta) {
    st.goal = meta;
    st.afterGoal = true;
    track('meta', { ramo: SEG.key, meta });
  }
  async function pedirNome(pergunta) {
    if (st.cliente) return;
    await biz(pergunta || 'Perfeito! Qual o seu nome?');
    const a = await ask([], 'Seu nome…', { focus: true });
    const nome = parseNome(a.text);
    if (nome) st.cliente = nome;
  }

  /* ---------------------------------------------------------------- fluxos */
  async function fluxoAgenda(m, cfg) {
    const A = cfg || SEG.agenda;
    if (!A) return fallback();
    const b = B();
    const tarde = /\b(tarde|depois do almoco|noite|fim do dia)\b/.test(m.n);
    let slots = (tarde && A.tarde) || A.manha;
    const item = acharItem(m.n, SEG.catalogo);
    if (item) st.item = item;
    let fala;
    const poster = A.poster && b.diaI === 1 && /\bamanha de manha\b/.test(m.n) && !tarde;
    if (poster) fala = A.poster;
    else {
      fala = A.oferta(b, SEG, slots);
      if (/\bamanha\b/.test(m.n) && b.diaI !== 1) fala = TX.amanhaFechado + minuscula(fala);
      else if (/\bhoje\b/.test(m.n)) fala = TX.hojeCheio + minuscula(fala);
    }
    await biz(fala);
    let a = await ask(poster ? [`Pode ser às ${slots[0]}`, `Prefiro às ${slots[1]}`] : slots, 'Escolha um horário…');
    const todos = A.manha.concat(A.tarde || []);
    let slot = null;
    for (let tentativa = 0; !slot; tentativa++) {
      slot = parseSlot(a.n, slots, true) || parseSlot(a.n, todos, true) || parseSlot(a.n, slots);
      if (slot) break;
      const pediuTarde = /\b(tarde|depois do almoco|noite)\b/.test(a.n);
      const pediuManha = /\b(manha|cedo|cedinho)\b/.test(a.n);
      const hm = a.n.match(/\b(\d{1,2})(?:h\d{0,2}|:\d{2})?\b/);
      const hora = hm && +hm[1] >= 6 && +hm[1] <= 22 ? +hm[1] : null;
      if (pediuManha && !pediuTarde && slots === A.manha) { slot = slots[0]; break; }
      if (RX.nao.test(a.n) || /\bnenhum\w*\b/.test(a.n)) return biz(TX.semHorario);
      if (tentativa >= 2) {
        if (outraCoisa(a)) return responder(a);
        slot = slots[0];
        break;
      }
      if (pediuTarde && A.tarde && slots !== A.tarde) { slots = A.tarde; await biz(TX.periodoTarde(slots)); }
      else if (hora) await biz(TX.ocupado(hora, slots));
      else if (outraCoisa(a)) return responder(a);
      else await biz(TX.soEsses(slots));
      a = await ask(slots, 'Escolha um horário…');
    }
    await pedirNome(A.pedeNome);
    await biz(A.confirma(B(), SEG, slot));
    await bastidores(A.bastidores(B(), SEG, slot));
    conquista(A.meta);
    await maisAlgo();
  }

  async function fluxoReserva(m) {
    const Rv = SEG.reserva;
    if (!Rv) return fallback();
    let pessoas = parsePessoas(m.n);
    let h = parseSlot(m.n, Rv.horarios, true);
    if (!pessoas || !h) {
      await biz(Rv.oferta(B({ hoje: true }), SEG, pessoas));
      const chips = pessoas ? Rv.horarios : [`2 pessoas, ${Rv.horarios[0]}`, `4 pessoas, ${Rv.horarios[1]}`];
      const a = await ask(chips, 'Pessoas e horário…');
      const p2 = parsePessoas(a.n);
      const h2 = parseSlot(a.n, Rv.horarios, true);
      if (!p2 && !h2 && !RX.sim.test(a.n) && outraCoisa(a)) return responder(a);
      pessoas = pessoas || p2 || 2;
      h = h || h2 || Rv.horarios[0];
    }
    await pedirNome(Rv.pedeNome);
    const b = B({ hoje: true });
    await biz(Rv.confirma(b, SEG, pessoas, h));
    await bastidores(Rv.bastidores(b, SEG));
    conquista(Rv.meta);
    await maisAlgo();
  }

  async function fluxoPedido(m) {
    const P = SEG.pedido;
    if (!P) return fallback();
    const cat = SEG.catalogo;
    let item = acharItem(m.n, cat);
    if (!item) {
      await biz(P.abertura(B(), SEG));
      let a = await ask(cat.map((i) => i.nome), 'Seu pedido…');
      item = acharItem(a.n, cat);
      if (!item) {
        if (!RX.sim.test(a.n) && outraCoisa(a)) return responder(a);
        await biz(P.naoTem(B(), SEG));
        a = await ask(['Pode ser!', 'Ver o cardápio']);
        item = RX.sim.test(a.n) ? cat[0] : acharItem(a.n, cat);
        if (!item) return responder(a);
      }
    }
    st.item = item;
    await biz(P.resumo(B(), SEG, item));
    const a2 = await ask(['Pix', 'Na entrega']);
    if (!/\b(pix|entrega|cartao|dinheiro|maquininha|credito|debito)\b/.test(a2.n) && outraCoisa(a2)) return responder(a2);
    await biz(P.confirma(B(), SEG, item, /\bpix\b/.test(a2.n)));
    await bastidores(P.bastidores(B(), SEG, item));
    conquista(P.meta);
    await maisAlgo();
  }

  async function fluxoCompra(m) {
    const C = SEG.compra;
    if (!C) return fallback();
    const item = acharItem(m.n, SEG.catalogo) || SEG.catalogo[0];
    st.item = item;
    let tam = '';
    if (item.tam === 'calcado') { const x = m.n.match(/\b(3[3-9]|4[0-6])\b/); tam = x ? x[1] : ''; }
    if (item.tam === 'roupa') { const x = m.n.match(/\b(pp|p|m|g|gg|xg)\b/); tam = x ? x[1].toUpperCase() : ''; }
    const extra = (tam ? ` no ${tam}` : '') + (item.cores ? `, em ${item.cores.join(' e em ')}` : '');
    const soPreco = /\b(quanto|preco|valor|custa)\b/.test(m.n) && !/\b(tem|tera|teria|disponivel|estoque)\b/.test(m.n);
    await biz((soPreco ? C.preco : C.temSim)(B(), SEG, item, extra));
    let a = await ask(['Separa pra mim!', 'Vou pensar']);
    const quer = RX.sim.test(a.n) || /\b(separa\w*|reserva\w*|quero|compro|vou levar|fechado)\b/.test(a.n);
    if (!quer) {
      if (RX.pensar.test(a.n) || RX.nao.test(a.n)) return biz(TX.pensar);
      return responder(a);
    }
    await biz(C.separado(B(), SEG, item));
    a = await ask(['Retirar na loja', 'Receber em casa']);
    const casa = /\b(casa|receber|entreg\w*|envia\w*|manda\w*|delivery)\b/.test(a.n);
    if (!casa && !/\b(retir\w*|busc\w*|pego|pegar|loja)\b/.test(a.n) && outraCoisa(a)) return responder(a);
    await biz(C.confirma(B(), SEG, item, casa));
    await bastidores(C.bastidores(B(), SEG, item));
    conquista(C.meta);
    await maisAlgo();
  }

  async function fluxoPreco(m) {
    const cat = SEG.catalogo || [];
    const item = acharItem(m.n, cat);
    if (item) {
      st.item = item;
      await biz(`${item.nome}: *${brl(item.preco)}* ${SEG.emoji}\nQuer agendar?`);
    } else {
      await biz(`Nossos valores ${SEG.emoji}\n${tabela(cat)}\nQuer agendar algum?`);
    }
    st.lastOffer = 'agenda';
    st.nextChips = ['Quero agendar'].concat(sugestoesLivres().filter((x) => !/\b(quanto|preco|custa|valor)\b/.test(norm(x))).slice(0, 1));
  }

  async function fluxoBusca(m) {
    const I = SEG.imoveis;
    if (!I) return fallback();
    const venda = /\b(compr\w*|venda|financ\w*)\b/.test(m.n) && !/\balug\w*\b/.test(m.n);
    const lst = venda ? I.venda : I.aluguel;
    await biz(SEG.busca.intro);
    await biz(lst.map((x) => `${x.icone} *${x.nome}*\n${x.det}`).join('\n\n'));
    await biz(SEG.busca.pergunta);
    const a = await ask(lst.map((x) => x.chip), 'Qual imóvel?');
    let im = lst.find((x) => x.keys.some((k) => new RegExp(`\\b${k}\\b`).test(a.n)));
    if (!im) {
      if (RX.nao.test(a.n) || RX.pensar.test(a.n)) return biz(TX.semImovel);
      if (RX.sim.test(a.n) || /\b(visit\w*|agend\w*|primeir\w*)\b/.test(a.n)) im = lst[0];
      else return responder(a);
    }
    st.imovel = im;
    return fluxoAgenda(a);
  }
  async function fluxoVisita(m) {
    if (st.imovel) return fluxoAgenda(m);
    await biz(TX.qualImovel);
    st.nextChips = ['Ver opções pra alugar', 'Ver opções à venda'];
  }
  async function fluxoAvaliacao(m) {
    const Av = SEG.avaliacao;
    if (!Av) return fallback();
    await biz(Av.intro);
    return fluxoAgenda(m, Av);
  }

  async function fluxoStatus() {
    const S = SEG.status;
    if (!S) return fallback();
    await biz(TX.consultando);
    await sleep(T(700));
    await biz(S.fala(B(), SEG));
    await bastidores(S.bastidores(B(), SEG));
    conquista(S.meta);
    await maisAlgo();
  }

  async function fluxoOleo() {
    const O = SEG.oleo;
    if (!O) return fallback();
    await biz(O.pergunta);
    const a = await ask(O.chips, 'Modelo e ano…');
    if (RX.pergunta.test(a.text) || acharIntent(a)) return responder(a);
    await biz(O.resposta);
    st.lastOffer = 'agenda';
    st.nextChips = ['Quero agendar', 'Vou pensar'];
  }

  async function fluxoPlano(m) {
    const Pl = SEG.plano;
    if (!Pl) return fallback();
    const precoParticular = async () => {
      await biz(SEG.preco(B()));
      st.lastOffer = 'agenda';
      st.nextChips = ['Quero agendar', 'Vocês aceitam convênio?'];
    };
    if (/\bparticular\b/.test(m.n)) return precoParticular();
    if (/\b(unimed|amil|bradesco|sulamerica|hapvida|notredame|intermedica|porto seguro|cassi|golden cross)\b/.test(m.n)) {
      await biz(Pl.atende);
    } else {
      await biz(Pl.pergunta);
      const a = await ask(['É particular'], 'Nome do plano…');
      if (/\bparticular\b/.test(a.n)) return precoParticular();
      const it = acharIntent(a);
      if (RX.pergunta.test(a.text) || (it && it.fluxo !== 'plano')) return responder(a);
      await biz(Pl.anotado);
    }
    st.lastOffer = 'agenda';
    st.nextChips = ['Quero marcar', 'Não, era só isso!'];
  }

  async function fluxoOrcamento() {
    const O = SEG.orcamento;
    if (!O) return fallback();
    await biz(O.pergunta);
    const a = await ask([], 'O que você precisa…', { focus: true });
    if (RX.humano.test(a.n) || (RX.pergunta.test(a.text) && temIntent(a))) return responder(a);
    await biz(O.confirma);
    await bastidores(O.bastidores);
    conquista(O.meta);
    await biz(O.depois);
    st.lastOffer = 'agenda';
    st.nextChips = ['Quero agendar', 'Não, era só isso!'];
  }

  async function fluxoLocal() {
    await biz(TX.local(SEG));
    const a = await ask(['Manda, por favor!', 'Não precisa']);
    if (RX.sim.test(a.n) || /\b(manda\w*|envia\w*|quero)\b/.test(a.n)) return biz(TX.localEnviada);
    if (RX.nao.test(a.n)) return biz(TX.tranquilo);
    return responder(a);
  }

  /* ---------------------------------------------------------------- etapas da demonstração */
  function sugestoesLivres() {
    return (SEG.sugestoes || []).filter((x) => !st.usadas.has(norm(x)));
  }
  function roleChips() {
    let chips;
    if (st.nextChips) { chips = st.nextChips; st.nextChips = null; }
    else if (st.afterGoal) chips = ['Não, era só isso!'].concat(sugestoesLivres().slice(0, 1));
    else chips = sugestoesLivres().slice(0, 3);
    chips = chips.map(toChip);
    // o botão "Encerrar" fica no cabeçalho; depois de várias mensagens, sugere o resultado
    if (st.turns >= 7) chips.unshift({ label: 'Ver resultado do teste', meta: { acao: 'encerrar' }, destaque: true });
    return chips;
  }

  async function definirPorTexto(m, tiles, aposOutro) {
    if (RX.oi.test(m.n)) { await palacio(TX.oiRamo); return false; }
    const sub = detectarRamo(m.n);
    if (sub) {
      SEG = montarSegmento(sub.seg, sub);
      marcarTile(tiles, sub.seg);
      return true;
    }
    const meta = R.meta.find((x) => x.re.test(m.n));
    if (meta || RX.pergunta.test(m.text) || RX.sim.test(m.n) || RX.nao.test(m.n)) {
      await palacio(meta ? meta.fala : TX.boaPergunta);
      if (meta && meta.link) st.linkChip = true;
      await palacio(aposOutro ? TX.qualRamo : R.reperguntaRamo);
      return false;
    }
    const rot = ramoLivre(m.text);
    SEG = montarSegmento('outro', rot ? { rotulo: rot } : null);
    marcarTile(tiles, 'outro');
    return true;
  }

  async function escolherRamo() {
    etapa(1);
    const tiles = addTiles();
    let aposOutro = false;
    for (;;) {
      const m = await ask([], aposOutro ? 'Ex.: academia, escola, pet shop…' : 'Ou escreva o seu ramo…', { attn: aposOutro, focus: aposOutro });
      if (m.meta.seg && m.meta.seg !== 'outro') { SEG = montarSegmento(m.meta.seg); break; }
      if (m.meta.seg === 'outro') {
        aposOutro = true;
        await palacio(R.ramoOutro);
        continue;
      }
      if (await definirPorTexto(m, tiles, aposOutro)) break;
    }
    track('ramo', { ramo: SEG.key, tipo: SEG.noun });
  }

  async function perguntarNome() {
    const s = SEG;
    const rot = s.key === 'outro' ? (s.rotulo !== R.segmentos.outro.rotulo ? s.rotulo : '') : s.noun;
    await palacio(rot ? `${cap(rot)}, ${s.reacao}! ${s.emoji}` : TX.vamosNessa(s));
    await palacio(s.insight(s.noun));
    await palacio(TX.nomePergunta(s));
    for (;;) {
      const m = await ask([{ label: `Usar “${s.exemplo}”`, texto: s.exemplo, meta: { nome: s.exemplo } }], 'Nome do seu negócio…', { attn: true, focus: true });
      if (m.meta.nome) { st.nome = m.meta.nome; break; }
      if (RX.oi.test(m.n)) { await palacio(TX.oiNome); continue; }
      const meta = R.meta.find((x) => x.re.test(m.n));
      if (RX.pergunta.test(m.text) || (meta && m.n.split(' ').length > 2)) {
        await palacio(meta ? meta.fala : TX.boaPergunta);
        if (meta && meta.link) st.linkChip = true;
        await palacio(TX.qualNome);
        continue;
      }
      const nome = limparNomeNegocio(m.text);
      if (!nome) { await palacio(TX.naoPegueiNome); continue; }
      st.nome = nome;
      break;
    }
    st.ref = refNegocio(st.nome);
    track('nome');
  }

  async function transformar() {
    etapa(2);
    await palacio(TX.anotado(st.nome));
    await palacio(TX.virando);
    await checklist(TX.configurando, SEG.setup, { setup: true });
    await sleep(T(250));
    setHeader('biz');
    addDivider(TX.divisorCliente);
    addNote(TX.dicaCliente);
    etapa(3);
    await sleep(T(500));
  }

  async function simulacao() {
    Object.assign(st, {
      t0: Date.now(), msgs: 0, counting: true, turns: 0, misses: 0, goal: null, afterGoal: false,
      lastOffer: null, nextChips: null, encerrar: false, imovel: null, item: null, usadas: new Set(),
    });
    await biz(SEG.saudacao(B(), SEG));
    while (!st.encerrar) {
      try {
        const m = await ask(roleChips(), 'Escreva como cliente…');
        await responder(m);
      } catch (e) {
        if (e === FIM) break;
        // um erro numa resposta não pode travar a demonstração
        console.error('[Palacio] erro ao responder: ' + ((e && e.stack) || e));
        setTyping(false);
        await biz(TX.fallback2(SEG));
      }
    }
    st.counting = false;
    st.t1 = Date.now();
  }

  async function revelacao() {
    etapa(4);
    await sleep(T(600));
    addDivider(TX.fimSimulacao);
    setHeader('palacio');
    await palacio(TX.curtiu);
    const agora = new Date();
    await palacio(TX.punchline(hhmm(agora), agora));
    await sleep(T(200));
    addResultado();
    await sleep(T(1100));
    await palacio(TX.dadosExemplo(B(), SEG));
    await palacio(TX.convite);
    addCTA();
    track('fim', { ramo: SEG.key, meta: st.goal || 'duvidas', mensagens: st.msgs });
  }

  async function posTeste() {
    for (;;) {
      const m = await ask([
        { label: 'Testar outro ramo', meta: { acao: 'denovo' } },
        { label: 'Quero meu agente →', href: waFinal() },
      ], 'Escreva uma mensagem…');
      if (m.meta.acao === 'denovo' || /\b(outro ramo|de novo|denovo|testar outro|recomec\w*|outra vez|mais uma vez|novamente)\b/.test(m.n)) {
        addDivider(TX.novoTeste);
        await palacio(R.denovo);
        return;
      }
      const meta = R.meta.find((x) => x.re.test(m.n));
      if (meta) {
        await palacio(meta.fala);
        if (meta.link) st.linkChip = true;
      } else if (RX.tchau.test(m.n)) await palacio(TX.valeu);
      else await palacio(TX.posTeste);
    }
  }

  async function main() {
    track('inicio');
    await sleep(T(700));
    for (const t of R.abertura) await palacio(t);
    for (;;) {
      await escolherRamo();
      await perguntarNome();
      await transformar();
      await simulacao();
      await revelacao();
      await posTeste();
    }
  }

  /* ---------------------------------------------------------------- altura no celular (teclado) */
  // mesmo valor do @media de desktop em style.css
  const desktop = window.matchMedia ? matchMedia('(min-width: 1100px)') : { matches: false };
  function fit() {
    const vv = window.visualViewport;
    const h = vv ? vv.height : window.innerHeight;
    // teclado aberto numa tela baixa: esconde as sugestões para sobrar espaço para a conversa
    document.body.classList.toggle('teclado', !desktop.matches && document.activeElement === input && h < 520);
    if (desktop.matches) {
      document.documentElement.style.removeProperty('--app-h');
    } else {
      document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
      if (document.activeElement === input) { window.scrollTo(0, 0); scrollEnd(); }
    }
    fadeChips();
  }
  (window.visualViewport || window).addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  input.addEventListener('focus', fit);
  input.addEventListener('blur', () => setTimeout(fit, 60));
  fit();

  setStatus();
  main().catch((e) => console.error('[Palacio] erro na conversa: ' + ((e && e.stack) || e)));
})();
