/* =========================================================================
   PALACIO SYSTEMS · landing page
   Cabeçalho, menu do celular, animações ao rolar e formulário que
   monta a mensagem e abre o WhatsApp (sem servidor).
   ========================================================================= */
(() => {
  'use strict';

  const WHATSAPP = '5511916140651';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temIO = 'IntersectionObserver' in window;

  /* ---------------------------------------------------------------- cabeçalho, progresso, link ativo */
  const hdr = $('[data-header]');
  const progresso = $('[data-progress]');
  const waFloat = $('.wa-float');
  const linksNav = $$('.nav > a[href^="#"]:not(.btn)');
  const secoes = linksNav.map((a) => $(a.getAttribute('href'))).filter(Boolean);

  let agendado = false;
  function atualizar() {
    agendado = false;
    const y = window.scrollY;
    hdr.classList.toggle('is-scrolled', y > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progresso.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (waFloat) waFloat.classList.toggle('is-visible', y > window.innerHeight * 0.7);

    const linha = window.innerHeight * 0.35;
    let atual = null;
    secoes.forEach((s) => { if (s.getBoundingClientRect().top <= linha) atual = s; });
    linksNav.forEach((a) => {
      const ativo = !!atual && a.getAttribute('href') === `#${atual.id}`;
      a.classList.toggle('is-active', ativo);
      if (ativo) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (!agendado) { agendado = true; requestAnimationFrame(atualizar); }
  }, { passive: true });
  window.addEventListener('resize', atualizar);
  atualizar();

  /* ---------------------------------------------------------------- menu do celular */
  const botaoMenu = $('.menu');
  const rotuloMenu = $('.menu .sr-only');
  function menu(aberto) {
    document.body.classList.toggle('nav-open', aberto);
    botaoMenu.setAttribute('aria-expanded', String(aberto));
    rotuloMenu.textContent = aberto ? 'Fechar menu' : 'Abrir menu';
  }
  botaoMenu.addEventListener('click', () => menu(!document.body.classList.contains('nav-open')));
  $$('.nav a').forEach((a) => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
  const telaLarga = window.matchMedia('(min-width: 1001px)');
  const fecharSeLarga = (e) => { if (e.matches) menu(false); };
  if (telaLarga.addEventListener) telaLarga.addEventListener('change', fecharSeLarga);

  /* ---------------------------------------------------------------- aparecer ao rolar */
  const revelar = $$('[data-reveal]');
  revelar.forEach((el) => {
    const grupo = Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal'));
    el.style.setProperty('--rd', `${Math.min(grupo.indexOf(el), 5) * 80}ms`);
  });
  if (temIO && !reduce) {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revelar.forEach((el) => io.observe(el));
  } else {
    revelar.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------------------------------------------------------------- brilho que segue o cursor */
  $$('[data-spot]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------------------------------------------------------------- profundidade no hero (só com mouse) */
  const hero = $('[data-hero]');
  if (hero && !reduce && window.matchMedia('(pointer: fine)').matches) {
    let quadro = 0;
    hero.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5) * 2);
        hero.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5) * 2);
      });
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--px', 0);
      hero.style.setProperty('--py', 0);
    });
  }

  /* ---------------------------------------------------------------- número que conta */
  const formatar = (n) => n.toLocaleString('pt-BR');
  $$('[data-count]').forEach((el) => {
    const alvo = Number(el.dataset.count);
    if (reduce || !temIO) { el.textContent = formatar(alvo); return; }
    el.textContent = '0';
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const inicio = performance.now();
      const passo = (t) => {
        const p = Math.min(1, (t - inicio) / 1400);
        el.textContent = formatar(Math.round(alvo * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    }, { threshold: 0.6 });
    io.observe(el);
  });

  /* ---------------------------------------------------------------- conversa no cartão de agentes de IA */
  const caixa = $('[data-chat-msgs]');
  if (caixa) {
    const conversa = [
      ['in', 'Oi! Vocês têm horário amanhã de manhã?'],
      ['out', 'Temos às 9h e às 10h30. Já deixo reservado no seu nome?'],
      ['in', 'Pode ser às 9h!'],
      ['out', 'Prontinho, reservado amanhã às 9h ✓ Te lembro 1h antes.'],
    ];
    const bolha = (lado, texto) => {
      const p = document.createElement('p');
      p.className = `b b-${lado}`;
      p.textContent = texto;
      return p;
    };

    if (reduce || !temIO) {
      conversa.forEach(([lado, texto]) => caixa.appendChild(bolha(lado, texto)));
    } else {
      let visivel = false;
      const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
      const quandoVisivel = async () => { while (!visivel) await esperar(300); };
      new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.3 }).observe(caixa);

      (async () => {
        for (;;) {
          await quandoVisivel();
          caixa.textContent = '';
          for (const [lado, texto] of conversa) {
            await quandoVisivel();
            if (lado === 'out') {
              const digitando = document.createElement('p');
              digitando.className = 'b b-out b-typing';
              digitando.innerHTML = '<i></i><i></i><i></i>';
              caixa.appendChild(digitando);
              await esperar(1100);
              digitando.remove();
            } else {
              await esperar(800);
            }
            caixa.appendChild(bolha(lado, texto));
            await esperar(lado === 'out' ? 1500 : 600);
          }
          await esperar(3400);
        }
      })();
    }
  }

  /* ---------------------------------------------------------------- "Quero um..." já escolhe o tipo no formulário */
  const tipo = $('#tipo');
  $$('[data-tipo]').forEach((a) => a.addEventListener('click', () => {
    if (tipo) tipo.value = a.dataset.tipo;
  }));

  /* ---------------------------------------------------------------- formulário → mensagem pronta no WhatsApp */
  const form = $('#form');
  const aviso = $('#form-status');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.classList.add('tentou');
      if (!form.checkValidity()) {
        form.reportValidity();
        if (aviso) aviso.textContent = 'Preencha os campos destacados para continuar.';
        return;
      }
      const dados = new FormData(form);
      const v = (campo) => String(dados.get(campo) || '').trim();
      const texto = [
        'Olá, Palacio Systems! Quero um orçamento.',
        '',
        `Nome: ${v('nome')}`,
        `WhatsApp: ${v('zap')}`,
        `Empresa ou projeto: ${v('empresa')}`,
        `Preciso de: ${v('tipo')}`,
        `Objetivo: ${v('objetivo')}`,
        '',
        v('msg'),
      ].join('\n');
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
      const janela = window.open(url, '_blank');
      if (janela) janela.opener = null;
      else window.location.href = url;
      if (aviso) aviso.textContent = 'Mensagem pronta! Confira o WhatsApp e toque em enviar.';
    });
  }

  /* ---------------------------------------------------------------- ano no rodapé */
  $$('[data-ano]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
