(function () {
  'use strict';

  /* ---------- Indicador de funcionamento (horário de Belém, UTC-3) ----------
     Horário do Instagram do cliente: 19h às 23h, todos os dias. CONFIRMAR. */
  var status = document.getElementById('status');
  if (status) {
    var hora = (new Date().getUTCHours() + 24 - 3) % 24;
    if (hora >= 19 && hora < 23) {
      status.textContent = 'Aberto agora · até 23h';
      status.classList.add('is-aberto');
    } else {
      status.textContent = 'Fechado agora · abre às 19h';
    }
  }

  /* ---------- Cardápio e sacola ---------- */
  var PRODUTOS = window.PRODUTOS || [];
  var CATEGORIAS = window.CATEGORIAS || [];
  var sacola = {}; // id -> quantidade

  var fmt = function (v) {
    return 'R$ ' + v.toFixed(2).replace('.', ',');
  };
  var porId = function (id) {
    return PRODUTOS.filter(function (p) { return p.id === id; })[0];
  };
  var el = function (tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };

  var raiz = document.getElementById('produtos');
  var barra = document.getElementById('barra-sacola');
  var barraTxt = document.getElementById('barra-sacola-texto');
  var dialogo = document.getElementById('sacola');
  var listaSacola = document.getElementById('sacola-lista');
  var totalSacola = document.getElementById('sacola-total');
  var form = document.getElementById('sacola-form');

  function totais() {
    var itens = 0, valor = 0;
    Object.keys(sacola).forEach(function (id) {
      var p = porId(id);
      if (!p) return;
      itens += sacola[id];
      valor += sacola[id] * p.preco;
    });
    return { itens: itens, valor: valor };
  }

  function mudar(id, delta, semFoco) {
    var ativo = document.activeElement;
    var rotulo = ativo && ativo.getAttribute && ativo.getAttribute('aria-label');
    var naSacola = !!(ativo && ativo.closest && ativo.closest('#sacola-lista'));
    var n = (sacola[id] || 0) + delta;
    if (n <= 0) delete sacola[id]; else sacola[id] = Math.min(n, 20);
    atualizar();
    if (semFoco) return; // clique vindo da hero: o foco fica onde está
    // os botões são recriados: devolve o foco ao botão equivalente (teclado e leitor de tela)
    var area = naSacola ? listaSacola : document.querySelector('.produto[data-id="' + id + '"]');
    if (!area) return;
    var alvo = null;
    if (rotulo) {
      area.querySelectorAll('button').forEach(function (b) {
        if (b.getAttribute('aria-label') === rotulo) alvo = b;
      });
    }
    if (!alvo) alvo = area.querySelector('.stepper__btn:last-child') || area.querySelector('.produto__acao button');
    if (!naSacola && !alvo) return;
    if (alvo) alvo.focus();
  }

  function stepper(id, rotulo) {
    var box = el('div', 'stepper');
    var menos = el('button', 'stepper__btn', '−');
    menos.type = 'button';
    menos.setAttribute('aria-label', 'Tirar um ' + rotulo);
    menos.addEventListener('click', function () { mudar(id, -1); });
    var qtd = el('span', 'stepper__qtd', String(sacola[id] || 0));
    qtd.setAttribute('aria-live', 'polite');
    var mais = el('button', 'stepper__btn', '+');
    mais.type = 'button';
    mais.setAttribute('aria-label', 'Adicionar mais um ' + rotulo);
    mais.addEventListener('click', function () { mudar(id, 1); });
    box.append(menos, qtd, mais);
    return box;
  }

  var CESTA = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10h17l-1.6 8.6a2 2 0 0 1-2 1.6H7.1a2 2 0 0 1-2-1.6L3.5 10z"/><path d="M8 10l3-6M16 10l-3-6M9.5 13.5v3.5M14.5 13.5v3.5"/></svg>';

  function cartao(p) {
    var recorte = p.ajuste === 'recorte';
    var art = el('article', 'produto' + (p.destaque ? ' produto--destaque' : ''));
    art.dataset.id = p.id;
    var c = el('div', 'cartao');

    var fig = el('div', 'cartao__foto ' + (recorte ? 'cartao__foto--recorte' : 'cartao__foto--moldura'));
    var img = el('img');
    img.src = p.foto;
    img.width = recorte ? 560 : 480; img.height = recorte ? 374 : 320;
    img.loading = 'lazy';
    img.alt = p.nome + ' do Combos Burguer';
    fig.append(img);

    var rod = el('div', 'cartao__rodape');
    rod.append(el('p', 'produto__desc', p.descricao), el('div', 'produto__acao'));
    c.append(fig, el('p', 'cartao__preco', fmt(p.preco)), el('h4', 'produto__nome', p.nome), rod);
    art.append(c);
    return art;
  }

  function renderAcao(art) {
    var p = porId(art.dataset.id);
    var acao = art.querySelector('.produto__acao');
    acao.textContent = '';
    art.classList.toggle('produto--ativo', !!sacola[p.id]);
    if (sacola[p.id]) {
      acao.append(stepper(p.id, p.nome));
    } else {
      var b = el('button', 'cesta');
      b.type = 'button';
      b.innerHTML = CESTA; // SVG fixo, sem dados de fora
      b.setAttribute('aria-label', 'Adicionar ' + p.nome + ' ao pedido');
      b.addEventListener('click', function () { mudar(p.id, 1); });
      acao.append(b);
    }
  }

  function montar() {
    if (!raiz) return;
    CATEGORIAS.forEach(function (c) {
      var sec = el('div', 'grupo');
      sec.id = c.id;
      var h = el('div', 'grupo__cab');
      h.append(el('h3', 'grupo__titulo', c.titulo), el('p', 'grupo__sub', c.sub));
      var grade = el('div', 'grade');
      PRODUTOS.filter(function (p) { return p.categoria === c.id; })
        .forEach(function (p) { grade.append(cartao(p)); });
      sec.append(h, grade);
      raiz.append(sec);
    });
  }

  function renderSacola() {
    listaSacola.textContent = '';
    Object.keys(sacola).forEach(function (id) {
      var p = porId(id);
      var li = el('li', 'sacola__item');
      var info = el('div', 'sacola__info');
      info.append(el('strong', null, p.nome), el('span', null, fmt(p.preco * sacola[id])));
      li.append(info, stepper(id, p.nome));
      listaSacola.append(li);
    });
    totalSacola.textContent = fmt(totais().valor);
  }

  function atualizar() {
    document.querySelectorAll('.produto').forEach(renderAcao);
    document.querySelectorAll('[data-add]').forEach(function (b) {
      var q = sacola[b.dataset.add] || 0;
      b.querySelector('.btn__txt').textContent = q ? 'No pedido (' + q + ')' : 'Adicionar';
    });
    var t = totais();
    if (t.itens > 0) {
      barra.hidden = false;
      barraTxt.textContent = 'Ver pedido · ' + t.itens + (t.itens === 1 ? ' item' : ' itens') + ' · ' + fmt(t.valor);
      document.body.classList.add('com-barra');
    } else {
      barra.hidden = true;
      document.body.classList.remove('com-barra');
      if (dialogo && dialogo.open) dialogo.close();
    }
    if (dialogo && dialogo.open) renderSacola();
  }

  function mensagem(dados) {
    var linhas = ['Olá! Quero fazer um pedido pelo site:', ''];
    Object.keys(sacola).forEach(function (id) {
      var p = porId(id);
      linhas.push(sacola[id] + 'x ' + p.nome + ' — ' + fmt(p.preco * sacola[id]));
    });
    linhas.push('', 'Total dos itens: ' + fmt(totais().valor) + ' (sem entrega)', '');
    linhas.push('Nome: ' + dados.nome);
    linhas.push('Endereço: ' + dados.endereco);
    if (dados.ref) linhas.push('Ponto de referência: ' + dados.ref);
    if (dados.obs) linhas.push('Observações: ' + dados.obs);
    return linhas.join('\n');
  }

  if (barra && dialogo) {
    barra.addEventListener('click', function () {
      renderSacola();
      dialogo.showModal();
    });
    dialogo.querySelector('[data-fechar]').addEventListener('click', function () { dialogo.close(); });
    dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!totais().itens) return;
      var f = new FormData(form);
      var texto = mensagem({
        nome: String(f.get('nome') || '').trim(),
        endereco: String(f.get('endereco') || '').trim(),
        ref: String(f.get('ref') || '').trim(),
        obs: String(f.get('obs') || '').trim()
      });
      var url = 'https://wa.me/' + window.WHATSAPP + '?text=' + encodeURIComponent(texto);
      window.open(url, '_blank', 'noopener');
    });
  }

  document.querySelectorAll('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () { mudar(b.dataset.add, 1, true); });
  });

  montar();
  atualizar();

  /* ---------- Menu do topo: destaca a seção que está na tela ---------- */
  var links = document.querySelectorAll('.topo__links a');
  if (links.length && 'IntersectionObserver' in window) {
    var alvos = [];
    links.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) alvos.push({ a: a, s: s });
    });
    var marcar = function (a) {
      links.forEach(function (l) { l.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
    };
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        alvos.forEach(function (x) { if (x.s === e.target) marcar(x.a); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    alvos.forEach(function (x) { io.observe(x.s); });
    marcar(links[0]);
  }
})();

/* ---------- Detalhes: topo com sombra ao rolar, entrada dos cards, pulo da barra do pedido ---------- */
(function () {
  'use strict';
  var topo = document.querySelector('.topo');
  if (topo) {
    var rolar = function () {
      topo.classList.toggle('topo--rolou', window.scrollY > 8);
    };
    window.addEventListener('scroll', rolar, { passive: true });
    rolar();
  }

  var movimento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (movimento && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-vis'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    document.querySelectorAll('.produto').forEach(function (p, i) {
      p.classList.add('revelar');
      p.style.transitionDelay = (i % 2) * 70 + 'ms';
      io.observe(p);
    });
    var cab = document.querySelector('.compra__cab');
    if (cab) io.observe(cab);
  }

  // barra do pedido dá um pulinho quando o total de itens muda
  var barra = document.getElementById('barra-sacola');
  var texto = document.getElementById('barra-sacola-texto');
  if (barra && texto && movimento && 'MutationObserver' in window) {
    new MutationObserver(function () {
      barra.classList.remove('bump');
      void barra.offsetWidth;
      barra.classList.add('bump');
    }).observe(texto, { childList: true, characterData: true, subtree: true });
  }
})();

/* ---------- Hero: combos em destaque (troca sozinha com o tempo; setas e losangos também) ---------- */
(function () {
  'use strict';
  var img = document.getElementById('hero-prato');
  var nome = document.getElementById('hero-nome');
  var botoes = Array.prototype.slice.call(document.querySelectorAll('[data-hero]'));
  if (!img || !nome || !botoes.length) return;
  var inicial = { src: img.getAttribute('src'), srcset: img.getAttribute('srcset'), sizes: img.getAttribute('sizes'), alt: img.alt, w: img.width, h: img.height, nome: nome.textContent };
  var atual = 0, timer = null, pausado = false;

  var animar = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !!img.animate;
  var troca = 0, ativas = [];
  // carrega todas as fotos antes: a troca fica instantânea, sem esperar download
  botoes.forEach(function (bt) {
    var q = (window.PRODUTOS || []).filter(function (x) { return x.id === bt.dataset.hero; })[0];
    if (q) [q.foto, q.fotoG].forEach(function (u) { if (u) { var im = new Image(); im.src = u; } });
  });
  function mover(el, de, para, ms, ease) {
    return el.animate([de, para], { duration: ms, easing: ease, fill: 'forwards' });
  }
  function mostrar(i) {
    var novo = (i + botoes.length) % botoes.length;
    if (novo === atual) return;
    atual = novo;
    botoes.forEach(function (o, k) { o.setAttribute('aria-pressed', k === atual ? 'true' : 'false'); });
    if (!animar) { aplicar(); return; }
    var n = ++troca;
    ativas.forEach(function (x) { x.cancel(); });
    var normal = { opacity: 1, scale: 1, translate: '0 0' };
    var saiu = { opacity: 0, scale: .94, translate: '-24px 0' };
    var veio = { opacity: 0, scale: .94, translate: '24px 0' };
    var s1 = mover(img, normal, saiu, 200, 'cubic-bezier(.4,0,1,1)');
    var s2 = mover(nome, normal, saiu, 200, 'cubic-bezier(.4,0,1,1)');
    ativas = [s1, s2];
    s1.finished.then(function () {
      if (n !== troca) return;
      aplicar();
      var pronto = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      return pronto.then(function () {
        if (n !== troca) return;
        var e1 = mover(img, veio, normal, 360, 'cubic-bezier(.2,.8,.2,1)');
        var e2 = mover(nome, veio, normal, 360, 'cubic-bezier(.2,.8,.2,1)');
        s1.cancel(); s2.cancel();
        ativas = [e1, e2];
        e1.finished.then(function () { if (n === troca) { e1.cancel(); e2.cancel(); } }, function () {});
      });
    }, function () {});
  }
  function aplicar() {
    var id = botoes[atual].dataset.hero;
    var p = (window.PRODUTOS || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    botoes.forEach(function (o, n) { o.setAttribute('aria-pressed', n === atual ? 'true' : 'false'); });
    img.classList.remove('hero__prato--alto');
    if (p.ajuste === 'recorte' && p.id !== 'combo-1-mucarela-calabresa') {
      var dim = p.dim || [1000, 700], alto = dim[0] / dim[1] < 1.2;
      img.src = p.foto; img.setAttribute('srcset', p.foto + ' ' + (p.larg || [520, 900])[0] + 'w, ' + p.fotoG + ' ' + (p.larg || [520, 900])[1] + 'w'); img.setAttribute('sizes', alto ? '(min-width:900px) 460px, 76vw' : '(min-width:900px) 640px, 94vw');
      img.width = dim[0]; img.height = dim[1]; img.alt = p.nome + ' do Combos Burguer'; nome.textContent = (p.nome.split('· ')[1] || p.nome);
      img.classList.remove('hero__prato--foto'); img.classList.toggle('hero__prato--alto', alto);
    } else if (p.ajuste === 'recorte') {
      img.src = inicial.src; img.setAttribute('srcset', inicial.srcset); img.setAttribute('sizes', inicial.sizes);
      img.width = inicial.w; img.height = inicial.h; img.alt = inicial.alt; nome.textContent = inicial.nome;
      img.classList.remove('hero__prato--foto');
    } else {
      img.alt = p.nome + ' do Combos Burguer';
      nome.textContent = p.nome.split('· ')[1] || p.nome;
      img.src = p.fotoG || p.foto; img.removeAttribute('srcset'); img.removeAttribute('sizes');
      img.width = 900; img.height = 600;
      img.classList.add('hero__prato--foto');
    }
  }
  function agendar() {
    clearInterval(timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // sem troca automática para quem pede menos movimento
    timer = setInterval(function () { if (!pausado && !document.hidden) mostrar(atual + 1); }, 5000);
  }

  botoes.forEach(function (b, i) { b.addEventListener('click', function () { mostrar(i); agendar(); }); });
  document.querySelectorAll('.hero__seta').forEach(function (b) {
    b.addEventListener('click', function () { mostrar(atual + Number(b.dataset.dir)); agendar(); });
  });
  var area = document.querySelector('.hero__info');
  if (area) {
    ['mouseenter', 'focusin'].forEach(function (ev) { area.addEventListener(ev, function () { pausado = true; }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { area.addEventListener(ev, function () { pausado = false; }); });
  }
  agendar();
})();

/* ---------- Menu do topo no celular: abre para o lado ao descer a página; o botão abre e fecha à mão ---------- */
(function () {
  'use strict';
  var topo = document.querySelector('.topo');
  var botao = document.getElementById('botao-menu');
  if (!topo || !botao) return;
  function definir(aberto) {
    topo.classList.toggle('topo--menu', aberto);
    botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  }
  botao.addEventListener('click', function () { definir(!topo.classList.contains('topo--menu')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') definir(false); });
  var jaAbriu = false;
  window.addEventListener('scroll', function () {
    if (window.innerWidth >= 900) return;
    var y = window.scrollY;
    if (y > 120 && !jaAbriu) { jaAbriu = true; definir(true); }      // desceu: abre sozinho, uma vez
    if (y < 40 && jaAbriu) { jaAbriu = false; definir(false); }       // voltou ao topo: fecha
  }, { passive: true });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900) definir(false); });
})();

/* ---------- Foto do produto: abre ao clicar no card (nome, preço, descrição e botão de adicionar) ---------- */
(function () {
  'use strict';
  var raiz = document.getElementById('produtos');
  var dlg = document.getElementById('foto-produto');
  if (!raiz || !dlg) return;
  var img = document.getElementById('fp-img');
  var atual = null;
  // teclado: a foto de cada card abre com Enter ou espaço
  raiz.querySelectorAll('.cartao__foto').forEach(function (f) {
    f.tabIndex = 0; f.setAttribute('role', 'button');
    f.setAttribute('aria-label', 'Ver foto de ' + (f.querySelector('img') ? f.querySelector('img').alt : 'produto'));
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
  });
  raiz.addEventListener('click', function (e) {
    var card = e.target.closest('.produto');
    if (!card || e.target.closest('.produto__acao')) return;
    var p = (window.PRODUTOS || []).filter(function (x) { return x.id === card.dataset.id; })[0];
    if (!p) return;
    var cat = (window.CATEGORIAS || []).filter(function (x) { return x.id === p.categoria; })[0];
    atual = card;
    img.src = p.fotoG || p.foto;
    img.alt = p.nome + ' do Combos Burguer';
    document.getElementById('fp-cat').textContent = cat ? cat.titulo + ' · ' + cat.sub : '';
    document.getElementById('fp-nome').textContent = p.nome;
    document.getElementById('fp-preco').textContent = 'R$ ' + p.preco.toFixed(2).replace('.', ',');
    document.getElementById('fp-desc').textContent = p.descricao;
    dlg.showModal();
  });
  dlg.querySelector('[data-fechar-foto]').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  document.getElementById('fp-add').addEventListener('click', function () {
    var alvo = atual && (atual.querySelector('.cesta') || atual.querySelector('.stepper__btn:last-child'));
    if (alvo) alvo.click();
    dlg.close();
  });
})();
