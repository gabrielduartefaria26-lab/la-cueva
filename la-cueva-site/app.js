/* ==========================================================================
   La Cueva — App: age gate, carrinho (localStorage), slider, render
   ========================================================================== */

/* favicon (brasão La Cueva) injetado em todas as páginas */
(function () {
  var head = document.head || document.getElementsByTagName('head')[0];
  if (!head) return;
  [['icon', 'favicon.png', 'image/png'], ['apple-touch-icon', 'apple-touch-icon.png', null]].forEach(function (f) {
    var l = document.createElement('link');
    l.rel = f[0]; l.href = f[1]; if (f[2]) l.type = f[2];
    head.appendChild(l);
  });
})();

const money = (n) => n.toFixed(2).replace('.', ',') + ' €';

/* ------------------------------------------------------------- age gate */
function initAgeGate() {
  if (localStorage.getItem('lc_age_ok') === '1') return;
  const el = document.getElementById('agegate');
  if (!el) return;
  el.classList.add('on');
  document.body.classList.add('noscroll');
  el.querySelector('[data-age="yes"]').addEventListener('click', () => {
    localStorage.setItem('lc_age_ok', '1');
    el.classList.remove('on');
    document.body.classList.remove('noscroll');
  });
  el.querySelector('[data-age="no"]').addEventListener('click', () => {
    window.location.href = 'https://www.google.com';
  });
}

/* ------------------------------------------------------------- cart */
const Cart = {
  get() { try { return JSON.parse(localStorage.getItem('lc_cart') || '[]'); } catch { return []; } },
  save(c) { localStorage.setItem('lc_cart', JSON.stringify(c)); this.sync(); },
  add(item) {
    const c = this.get();
    const found = c.find(i => i.id === item.id);
    if (found) found.qty += (item.qty || 1);
    else c.push({ ...item, qty: item.qty || 1 });
    this.save(c);
    toast(item.kind === 'event' ? 'Reserva adicionada ao carrinho' : 'Adicionado ao carrinho');
  },
  remove(id) { this.save(this.get().filter(i => i.id !== id)); this.render(); },
  setQty(id, q) {
    const c = this.get(); const it = c.find(i => i.id === id);
    if (it) { it.qty = Math.max(1, q); this.save(c); this.render(); }
  },
  count() { return this.get().reduce((s, i) => s + i.qty, 0); },
  total() { return this.get().reduce((s, i) => s + i.price * i.qty, 0); },
  sync() {
    const b = document.querySelectorAll('[data-cart-count]');
    const n = this.count();
    b.forEach(el => { el.textContent = n; el.style.display = n ? 'grid' : 'none'; });
  },
  render() {
    const wrap = document.getElementById('drawer-items');
    if (!wrap) return;
    const items = this.get();
    if (!items.length) {
      wrap.innerHTML = '<div class="empty">Seu carrinho está vazio.<br>Descubra nossos vinhos e eventos.</div>';
    } else {
      wrap.innerHTML = items.map(i => `
        <div class="citem">
          <div class="mini"><div class="cmini-bottle ${i.color || 'wine-red'}" style="background:${bottleColor(i.color)}"></div></div>
          <div class="cinfo">
            <div class="cn">${i.name}</div>
            <div class="cmeta">${i.kind === 'event' ? 'Reserva de evento' : (i.region || '')}</div>
            <div class="qty">
              <button data-dec="${i.id}">−</button><span>${i.qty}</span><button data-inc="${i.id}">+</button>
            </div>
          </div>
          <div style="text-align:right">
            <div class="cp">${money(i.price * i.qty)}</div>
            <button class="rm" data-rm="${i.id}">remover</button>
          </div>
        </div>`).join('');
    }
    const t = document.getElementById('drawer-total');
    if (t) t.textContent = money(this.total());
    wrap.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => this.setQty(b.dataset.inc, (this.get().find(x=>x.id===b.dataset.inc).qty)+1));
    wrap.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => this.setQty(b.dataset.dec, (this.get().find(x=>x.id===b.dataset.dec).qty)-1));
    wrap.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => this.remove(b.dataset.rm));
  }
};

function bottleColor(c) {
  return ({
    'wine-red': 'linear-gradient(160deg,#4a1116,#2a0a0d)',
    'wine-white': 'linear-gradient(160deg,#7d6a2f,#4f421d)',
    'wine-rose': 'linear-gradient(160deg,#c98a8f,#a2555c)',
    'wine-spark': 'linear-gradient(160deg,#3a5540,#22321f)'
  })[c] || 'linear-gradient(160deg,#4a1116,#2a0a0d)';
}

/* ------------------------------------------------------------- drawer */
function initDrawer() {
  const overlay = document.getElementById('drawer-overlay');
  const drawer = document.getElementById('drawer');
  const open = () => { Cart.render(); overlay?.classList.add('on'); drawer?.classList.add('on'); };
  const close = () => { overlay?.classList.remove('on'); drawer?.classList.remove('on'); };
  document.querySelectorAll('[data-open-cart]').forEach(b => b.onclick = open);
  document.querySelectorAll('[data-close-cart]').forEach(b => b.onclick = close);
  overlay?.addEventListener('click', close);
}

/* ------------------------------------------------------------- toast */
let toastTimer;
function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 2200);
}

/* ------------------------------------------------------------- bottle html */
function bottleHTML(p) {
  const short = p.name.split('·')[0].split('«')[0].trim().slice(0, 16);
  return `<div class="bottle ${p.color}"><div class="neck"></div><div class="body"></div><div class="lbl">${short}</div></div>`;
}
function productCard(p) {
  const bio = p.badges.find(b => b === 'bio' || b === 'Demeter');
  const award = p.badges.find(b => /pts|Gold|Decanter|RVF|Jancis|G&G|Gault/.test(b));
  const gp = money(p.price / (p.vol || 0.75));
  return `
  <article class="product">
    <a class="thumb${p.photo ? ' has-photo' : ''}" href="produto.html?id=${p.id}">
      <div class="badges">
        ${bio ? `<span class="badge bio">${bio}</span>` : ''}
        ${!p.photo && award ? `<span class="badge award">★ ${award}</span>` : ''}
      </div>
      ${p.photo ? `<img class="pthumb" src="${p.photo}" alt="${p.name}" loading="lazy">` : bottleHTML(p)}
    </a>
    <div class="info">
      <div class="region">${p.region}</div>
      <a class="name" href="produto.html?id=${p.id}">${p.name}</a>
      <div class="desc">${p.desc}</div>
      <div class="grundpreis">${gp}/L · <span>Contém sulfitos</span></div>
      <div class="buy">
        <div class="price">${money(p.price)} <small>/ Fl.</small></div>
        <button class="btn btn-primary btn-sm" data-add="${p.id}">Add</button>
      </div>
    </div>
  </article>`;
}
function wireAddButtons(scope = document) {
  scope.querySelectorAll('[data-add]').forEach(b => {
    b.onclick = () => {
      const p = PRODUCTS.find(x => x.id === b.dataset.add);
      if (p) Cart.add({ id: p.id, name: p.name, price: p.price, region: p.region, color: p.color, kind: 'product' });
    };
  });
}

/* ------------------------------------------------------------- event card */
function eventCard(e) {
  return `
  <article class="event-card">
    <div class="top"><div class="date">${e.day} ${e.month}</div><div class="day">${e.weekday} · ${e.time}</div></div>
    <div class="body">
      <h3>${e.title}</h3>
      <div class="place">${e.place}</div>
      <p class="desc" style="font-size:14px;color:var(--ink-soft)">${e.desc}</p>
      <div class="facts"><span><span class="n">${e.people}</span> pessoas</span><span class="spots">Vagas limitadas</span></div>
    </div>
    <div class="foot">
      <div class="price">${money(e.price)} <small style="font-size:12px;color:var(--ink-faint)">/ pessoa</small></div>
      <button class="btn btn-primary btn-sm" data-book="${e.id}">Reservar vaga</button>
    </div>
  </article>`;
}
function wireBookButtons(scope = document) {
  scope.querySelectorAll('[data-book]').forEach(b => {
    b.onclick = () => {
      const e = EVENTS.find(x => x.id === b.dataset.book);
      if (e) Cart.add({ id: e.id, name: `${e.title} · ${e.day} ${e.month}`, price: e.price, kind: 'event', color: 'wine-red' });
    };
  });
}

/* ------------------------------------------------------------- slider */
function initSlider() {
  const slides = [...document.querySelectorAll('.slide')];
  if (!slides.length) return;
  const dots = [...document.querySelectorAll('.slider-dots button')];
  let i = 0, timer;
  const go = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 6000); };
  dots.forEach((d, k) => d.onclick = () => { go(k); auto(); });
  document.querySelector('.slider-arrow.next')?.addEventListener('click', () => { go(i + 1); auto(); });
  document.querySelector('.slider-arrow.prev')?.addEventListener('click', () => { go(i - 1); auto(); });

  // arraste / swipe lateral (dedo + mouse) via Pointer Events
  const stage = document.querySelector('.slides');
  if (stage) {
    let startX = null, startY = null, active = false;
    const THRESH = 45;
    stage.addEventListener('pointerdown', (e) => { startX = e.clientX; startY = e.clientY; active = true; });
    stage.addEventListener('pointerup', (e) => {
      if (!active || startX === null) { active = false; return; }
      active = false;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      startX = startY = null;
      if (Math.abs(dx) > THRESH && Math.abs(dx) > Math.abs(dy)) { go(i + (dx < 0 ? 1 : -1)); auto(); }
    });
    stage.addEventListener('pointercancel', () => { active = false; startX = startY = null; });
    stage.addEventListener('pointerleave', () => { active = false; startX = startY = null; });
  }

  go(0); auto();
}

/* ------------------------------------------------------------- mobile nav */
function initNav() {
  const h = document.querySelector('.hamburger');
  const nav = document.querySelector('.nav');
  h?.addEventListener('click', () => nav.classList.toggle('open'));
}

/* ------------------------------------------------------------- shop page */
function initShop() {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;
  const base = PRODUCTS.filter(p => p.photo);
  const render = (type) => {
    const list = type === 'all' ? base : base.filter(p => p.type === type);
    grid.innerHTML = list.map(productCard).join('');
    wireAddButtons(grid);
  };
  render('all');
  document.querySelectorAll('.filters button').forEach(b => {
    const f = b.dataset.filter;
    const n = f === 'all' ? base.length : base.filter(p => p.type === f).length;
    if (n === 0) { b.style.display = 'none'; return; }
    b.onclick = () => {
      document.querySelectorAll('.filters button').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      render(f);
    };
  });
}

/* ------------------------------------------------------------- events page */
function initEventsPage() {
  const grid = document.getElementById('events-full');
  if (!grid) return;
  grid.innerHTML = EVENTS.map(eventCard).join('');
  wireBookButtons(grid);
  // preencher select do formulário
  const sel = document.getElementById('ev-select');
  if (sel) sel.innerHTML = '<option value="">Selecione um evento</option>' +
    EVENTS.map(e => `<option>${e.title} · ${e.day} ${e.month}</option>`).join('');
}

/* ------------------------------------------------------------- blog page */
function postCard(p) {
  return `
  <article class="post">
    <div class="cover ${p.cover || ''}"></div>
    <div class="pbody">
      <div class="pdate">${p.date}</div>
      <h3>${p.title}</h3>
      <p>${p.excerpt}</p>
    </div>
  </article>`;
}
function initBlog() {
  const el = document.getElementById('blog-list');
  if (!el || typeof POSTS === 'undefined') return;
  el.innerHTML = POSTS.map(postCard).join('');
}

/* ------------------------------------------------------------- product detail (PDP) */
function initProduct() {
  const wrap = document.getElementById('product-detail');
  if (!wrap || typeof PRODUCTS === 'undefined') return;
  const id = new URLSearchParams(location.search).get('id');
  const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];
  const vol = p.vol || 0.75;
  const gp = money(p.price / vol);
  const typeLabel = { tinto: 'Tinto', branco: 'Branco', rose: 'Rosé', espumante: 'Espumante' }[p.type] || '';
  const bio = p.badges.find(b => b === 'bio' || b === 'Demeter');
  const awards = p.badges.filter(b => /pts|Gold|Decanter|RVF|Jancis|G&G|Gault/.test(b));
  wrap.innerHTML = `
    <div class="crumbs"><a href="index.html">Home</a> · <a href="loja.html">Loja</a> · ${p.name}</div>
    <div class="pdp">
      <div class="pdp-media${p.photo ? ' has-photo' : ''}">
        ${p.photo ? `<img class="pdp-img" src="${p.photo}" alt="${p.name}">` : `<div class="pdp-bottle">${bottleHTML(p)}</div>`}
        ${bio ? `<span class="badge bio">${bio}</span>` : ''}
      </div>
      <div class="pdp-info">
        <div class="region"><span>${typeLabel}</span> · ${p.region}</div>
        <h1 class="pdp-name">${p.name}</h1>
        <div class="pdp-price">${money(p.price)} <small>inkl. MwSt.</small></div>
        <div class="grundpreis">${gp}/L · <span>Contém sulfitos</span></div>
        ${awards.length ? `<div class="pdp-awards">${awards.map(a => `<span class="badge award">★ ${a}</span>`).join('')}</div>` : ''}
        <p class="pdp-desc">${p.desc}</p>
        <table class="pdp-specs">
          <tr><td>Tipo</td><td>${typeLabel}</td></tr>
          <tr><td>Região</td><td>${p.region}</td></tr>
          <tr><td>Uvas</td><td>${p.grapes}</td></tr>
          <tr><td>Volume</td><td>${Math.round(vol * 1000)} ml</td></tr>
          <tr><td>Preço por litro</td><td>${gp}</td></tr>
        </table>
        <div class="pdp-buy">
          <div class="qty-pick"><button data-q="-">−</button><span id="pdp-qty">1</span><button data-q="+">+</button></div>
          <button class="btn btn-primary" id="pdp-add">Adicionar ao carrinho</button>
        </div>
        <div class="pay-strip">
          <span class="pay-lbl">Formas de pagamento</span>
          <div class="pay-icons">
            <span class="pay">PayPal</span><span class="pay">Visa</span><span class="pay">Mastercard</span>
            <span class="pay">Klarna</span><span class="pay">SEPA</span><span class="pay">Apple Pay</span><span class="pay">Google Pay</span>
          </div>
        </div>
      </div>
    </div>`;
  let q = 1;
  wrap.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
    q = Math.max(1, q + (b.dataset.q === '+' ? 1 : -1));
    document.getElementById('pdp-qty').textContent = q;
  });
  document.getElementById('pdp-add').onclick = () =>
    Cart.add({ id: p.id, name: p.name, price: p.price, region: p.region, color: p.color, kind: 'product', qty: q });
  // recomendações (mesma cor/tipo primeiro)
  let recos = PRODUCTS.filter(x => x.id !== p.id && x.photo && x.type === p.type);
  recos = (recos.length >= 4 ? recos : recos.concat(PRODUCTS.filter(x => x.id !== p.id && x.photo && x.type !== p.type))).slice(0, 4);
  const rc = document.getElementById('product-recos');
  if (rc) { rc.innerHTML = recos.map(productCard).join(''); wireAddButtons(rc); }
  document.title = 'La Cueva — ' + p.name;
}

/* ------------------------------------------------------------- cart page */
function initCartPage() {
  const wrap = document.getElementById('cart-page');
  if (!wrap) return;
  const render = () => {
    const items = Cart.get();
    const box = document.getElementById('cart-lines');
    const sum = document.getElementById('cart-summary');
    if (!items.length) {
      box.innerHTML = '<div class="empty" style="padding:60px 0;text-align:center;color:var(--ink-faint)">Seu carrinho está vazio.<br><a href="loja.html" style="color:var(--wine);text-decoration:underline">Ver a loja</a></div>';
      if (sum) sum.style.display = 'none';
      return;
    }
    if (sum) sum.style.display = 'block';
    box.innerHTML = items.map(i => `
      <div class="citem" style="align-items:center">
        <div class="mini"><div class="cmini-bottle" style="background:${bottleColor(i.color)}"></div></div>
        <div class="cinfo">
          <div class="cn">${i.name}</div>
          <div class="cmeta">${i.kind === 'event' ? 'Reserva de evento' : (i.region || '')}</div>
          <div class="qty"><button data-dec="${i.id}">−</button><span>${i.qty}</span><button data-inc="${i.id}">+</button></div>
        </div>
        <div style="text-align:right"><div class="cp">${money(i.price * i.qty)}</div><button class="rm" data-rm="${i.id}">remover</button></div>
      </div>`).join('');
    document.getElementById('cart-total').textContent = money(Cart.total());
    box.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { Cart.setQty(b.dataset.inc, Cart.get().find(x=>x.id===b.dataset.inc).qty+1); render(); });
    box.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { Cart.setQty(b.dataset.dec, Cart.get().find(x=>x.id===b.dataset.dec).qty-1); render(); });
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { Cart.remove(b.dataset.rm); render(); });
  };
  render();

  const btn = document.getElementById('checkout-btn');
  if (btn) btn.onclick = async () => {
    const items = Cart.get();
    if (!items.length) return;
    btn.disabled = true; btn.textContent = 'Redirecionando…';
    try {
      const r = await fetch('/api/create-checkout-session', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      if (!r.ok) throw new Error('nao-config');
      const data = await r.json();
      if (data.url) { window.location.href = data.url; return; }
      throw new Error('sem-url');
    } catch (e) {
      btn.disabled = false; btn.textContent = 'Pedido com obrigação de pagamento';
      const note = document.getElementById('checkout-note');
      if (note) note.style.display = 'block';
    }
  };
}

/* ------------------------------------------------------------- boot */
/* conteúdo ao vivo: o painel /admin publica no Blob; o site lê daqui em runtime */
const CONTENT_URL = 'https://uokym3yymxq9vfpy.public.blob.vercel-storage.com/content.json';

function renderContent() {
  const scroller = document.getElementById('home-products');
  if (scroller) { scroller.innerHTML = PRODUCTS.filter(p => p.photo).slice(0, 10).map(productCard).join(''); wireAddButtons(scroller); }
  const evHome = document.getElementById('home-events');
  if (evHome) { evHome.innerHTML = EVENTS.map(eventCard).join(''); wireBookButtons(evHome); }
  initShop();
  initEventsPage();
  initBlog();
  initProduct();
}

function refreshFromBlob() {
  fetch(CONTENT_URL, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => {
    if (!d || !Array.isArray(d.products)) return;
    PRODUCTS.splice(0, PRODUCTS.length, ...d.products);
    if (Array.isArray(d.events)) EVENTS.splice(0, EVENTS.length, ...d.events);
    if (Array.isArray(d.posts)) POSTS.splice(0, POSTS.length, ...d.posts);
    renderContent();
    if (window.I18N && I18N.rev) I18N.apply(I18N.lang);
  }).catch(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
  renderContent();
  initAgeGate();
  initDrawer();
  initSlider();
  initNav();
  Cart.sync();
  initCartPage();
  I18N.init();
  refreshFromBlob();
});

/* ==========================================================================
   i18n — troca DE / PT ao vivo. Dicionário PT -> DE.
   Default: alemão (idioma do launch). Botão no cabeçalho alterna com PT.
   ========================================================================== */
const I18N = {
  lang: localStorage.getItem('lc_lang') || 'de',
  rev: null,
  de: {
    /* nav + rodapé + geral */
    "Home": "Start", "Eventos": "Events", "Loja": "Shop", "Sobre Nós": "Über uns", "Contato": "Kontakt",
    "Carrinho": "Warenkorb", "Navegação": "Navigation", "Legal": "Rechtliches",
    "Reservar": "Buchen",
    /* age gate (HTML já em DE -> chave PT p/ permitir voltar) */
    "Bem-vindo à La Cueva": "Willkommen bei La Cueva",
    "Para entrar, confirme que você tem 18 anos ou mais. Vendemos vinho e bebidas alcoólicas.": "Um fortzufahren, bestätigen Sie bitte, dass Sie 18 Jahre oder älter sind. Wir verkaufen Wein und alkoholische Getränke.",
    "Tenho 18 anos ou mais": "Ich bin 18 Jahre oder älter",
    "Sou menor": "Ich bin jünger",
    "Ao continuar, você aceita a nossa": "Mit dem Fortfahren akzeptieren Sie unsere",
    "política de privacidade": "Datenschutzerklärung",
    /* hero slides (fragmentos com <em>) */
    "Weinverkostung als Erlebnis": "Weinverkostung als Erlebnis",
    "Descubra vinhos": "Echte Weine", "de verdade": "entdecken", ", sem formalidade": ", ganz ohne Förmlichkeit",
    "Uma noite de degustação em torno de vinhos bio premiados, com gente boa e uma boa história.": "Ein Abend rund um prämierte Bio-Weine, mit guter Gesellschaft und einer guten Geschichte.",
    "Próximo evento · 14 de agosto · Gröbenzell · a partir de 69 €": "Nächster Termin · 14. August · Gröbenzell · ab 69 €",
    "Reservar vaga": "Platz buchen", "Nossa história": "Unsere Geschichte",
    "Premiados e exclusivos": "Prämiert und exklusiv",
    "Vinicultores e enólogos de": "Winzer und Önologen aus", "várias gerações": "mehreren Generationen",
    "Famílias vinícolas da França e da Alemanha, com tradição de gerações. Vinhos exclusivos, de produção controlada e muito premiados.": "Weingüterfamilien aus Frankreich und Deutschland, mit Tradition über Generationen. Exklusive Weine, kontrollierte Produktion, vielfach ausgezeichnet.",
    "Ver a loja": "Zum Shop",
    "Uma fonda que virou": "Aus einer Fonda wurde", "tradição": "Tradition",
    "De um ponto de encontro de intelectuais na Cidade do México a uma mesa perto de Munique.": "Von einem Treffpunkt für Intellektuelle in Mexiko-Stadt an einen Tisch bei München.",
    "Conheça a família": "Lernen Sie die Familie kennen",
    /* trust strip */
    "Entregamos": "Wir liefern", "Envio em toda a região": "Versand in der ganzen Region",
    "Confiança": "Vertrauen", "Vinhos bio e premiados": "Bio-Weine, ausgezeichnet",
    "Atendimento Online": "Online-Beratung", "Suporte por WhatsApp": "Support per WhatsApp",
    /* eventos */
    "Reserve seu lugar": "Sichern Sie sich Ihren Platz",
    "As vagas são limitadas e preenchem rápido. Escreva no WhatsApp e garanta sua presença.": "Die Plätze sind begrenzt und schnell vergeben. Schreiben Sie uns per WhatsApp.",
    "Agenda": "Termine", "Próximos eventos": "Nächste Termine",
    "Ver cronograma completo →": "Ganzen Terminplan ansehen →",
    "Cronograma de degustações": "Terminplan der Verkostungen",
    "Reserve sua vaga em poucos cliques. Grupos e eventos corporativos sob medida.": "Buchen Sie Ihren Platz mit wenigen Klicks. Gruppen und Firmenevents nach Maß.",
    /* eventos dinâmicos (data.js) */
    "Quinta": "Donnerstag",
    "Descobrir vinhos bio": "Bio-Weine entdecken",
    "Restaurante parceiro · Gröbenzell": "Partnerrestaurant · Gröbenzell",
    "Restaurante parceiro · München": "Partnerrestaurant · München",
    "Degustação guiada começando por um espumante do Alsace, com harmonização.": "Geführte Verkostung, beginnend mit einem Crémant aus dem Elsass, mit Speisenbegleitung.",
    "Uma viagem pela França: Bordeaux, Provence, Alsace e Rhône.": "Eine Reise durch Frankreich: Bordeaux, Provence, Elsass und Rhône.",
    "O formato autoral México e Alemanha, com champagne EPC.": "Das eigene Format Mexiko und Deutschland, mit EPC-Champagner.",
    "8 a 16": "8 bis 16", "10 a 18": "10 bis 18", "12 a 20": "12 bis 20",
    "pessoas": "Personen", "6 vagas": "6 Plätze frei", "9 vagas": "9 Plätze frei", "12 vagas": "12 Plätze frei",
    "/ pessoa": "/ Person",
    /* como funciona */
    "Como funciona uma degustação": "So läuft eine Verkostung ab",
    "Sem prova oral. Só o prazer de provar.": "Keine Prüfung. Nur der Genuss des Probierens.",
    "Como funciona": "So läuft es ab",
    "Você reserva": "Sie buchen",
    "Escolhe a data e o restaurante parceiro, e garante sua vaga em poucos cliques.": "Wählen Sie Datum und Partnerrestaurant und sichern Sie sich Ihren Platz mit wenigen Klicks.",
    "A gente conduz": "Wir führen Sie",
    "Começamos por um branco ou espumante leve e seguimos descobrindo, sem formalidade.": "Wir starten mit einem leichten Weiß- oder Schaumwein und entdecken gemeinsam weiter, ganz ohne Förmlichkeit.",
    "Você leva pra casa": "Sie nehmen mit",
    "Gostou de um vinho? Leva a garrafa na hora ou pela nossa loja.": "Ein Wein hat Ihnen geschmeckt? Nehmen Sie die Flasche direkt mit oder über unseren Shop.",
    "Escolhe a data e o restaurante parceiro e garante sua vaga.": "Wählen Sie Datum und Partnerrestaurant und sichern Sie sich Ihren Platz.",
    "Começamos por um branco ou espumante leve e seguimos descobrindo.": "Wir starten mit einem leichten Weiß- oder Schaumwein und entdecken gemeinsam weiter.",
    "Gostou de um vinho? Leva a garrafa na hora ou pela loja.": "Ein Wein hat Ihnen geschmeckt? Nehmen Sie die Flasche direkt mit oder über den Shop.",
    /* história (home) */
    "Começou numa fonda na Cidade do México": "Alles begann in einer Fonda in Mexiko-Stadt",
    "O nome La Cueva vem da fonda da avó de Ana, a casa de comida caseira que virou ponto de encontro de intelectuais como Diego Rivera e Carlos Fuentes. Era gente reunida ao redor de uma mesa, com o que dizer.": "Der Name La Cueva stammt von der Fonda von Anas Großmutter, einem Ort für hausgemachtes Essen, der zum Treffpunkt für Intellektuelle wie Diego Rivera und Carlos Fuentes wurde. Menschen, die sich um einen Tisch versammelten und etwas zu sagen hatten.",
    "Vinho e pensamento sempre estiveram juntos. Por isso escolhemos vinhos biológicos: feitos com respeito à terra e ao tempo, como quem cultiva boas ideias.": "Wein und Denken gehörten immer zusammen. Deshalb wählen wir Bio-Weine: mit Respekt vor Boden und Zeit gemacht, so wie man gute Ideen pflegt.",
    "Hoje, perto de Munique, Ana e Mathias seguem a mesma ideia. A filha Julia, enóloga, foi o gatilho da família para entrar no mundo do vinho. Cada garrafa que servimos tem um rosto e uma história.": "Heute, bei München, führen Ana und Mathias dieselbe Idee fort. Tochter Julia, Önologin, gab der Familie den Anstoß, in die Weinwelt einzusteigen. Jede Flasche, die wir ausschenken, hat ein Gesicht und eine Geschichte.",
    "Conheça a família →": "Lernen Sie die Familie kennen →",
    /* produtos (home) */
    "Nossa seleção": "Unsere Auswahl",
    "Vinhos escolhidos garrafa a garrafa": "Weine, Flasche für Flasche ausgewählt",
    "Ver a loja completa →": "Zum ganzen Shop →",
    "Alsace": "Elsass",
    /* descrições de produto */
    "O rosé bio do verão, cítrico e crocante.": "Der Bio-Rosé des Sommers, zitrusfrisch und knackig.",
    "Rosé bio, macio e fresco, rosa pálido.": "Bio-Rosé, weich und frisch, blassrosa.",
    "Vinho leve e frutado, morango e cereja.": "Leicht und fruchtig, Erdbeere und Kirsche.",
    "Rosé gourmet servido em estrelados Michelin.": "Gourmet-Rosé, serviert in Michelin-Restaurants.",
    "Tinto profundo e equilibrado, taninos macios.": "Tiefer, ausgewogener Rotwein mit weichen Tanninen.",
    "Fermentado sem enxofre, textura crocante da fruta.": "Ohne Schwefel vergoren, knackige Fruchttextur.",
    "Buquê expressivo e gourmet, final aveludado.": "Ausdrucksstarkes, gourmethaftes Bouquet, samtiger Abgang.",
    "Seco, cítrico e mineral, de solo de arenito rosa.": "Trocken, zitrusfrisch und mineralisch, von rosa Sandstein.",
    "Complexo, notas de frutas secas e damasco.": "Komplex, Noten von Trockenfrüchten und Aprikose.",
    "Cuvée de parcela única de arenito rosa.": "Cuvée aus einer einzigen Lage rosa Sandstein.",
    "Elegante e macio, ideal para iniciantes no tinto.": "Elegant und weich, ideal für Rotwein-Einsteiger.",
    "Carignan, uma uva esquecida da Provence. Sedoso.": "Carignan, eine vergessene Rebe der Provence. Seidig.",
    "Produção limitada, um ano em carvalho francês.": "Limitierte Produktion, ein Jahr in französischer Eiche.",
    "Cru Bourgeois Supérieur, cassis e licorice.": "Cru Bourgeois Supérieur, Cassis und Lakritz.",
    "Safra bio premiada, cheia de personalidade.": "Prämierter Bio-Jahrgang, voller Persönlichkeit.",
    "Rubi intenso, potencial de guarda.": "Intensives Rubinrot, mit Lagerpotenzial.",
    "Método tradicional, 36 meses de maturação.": "Traditionelle Methode, 36 Monate Reifung.",
    "Espumante rosé, método tradicional.": "Rosé-Schaumwein, traditionelle Methode.",
    "Fresco e elegante, aromas de frutas vermelhas.": "Frisch und elegant, Aromen roter Früchte.",
    "Gourmet e dinâmico, cítrico e maçã branca.": "Gourmet und dynamisch, Zitrus und weißer Apfel.",
    "Rosé fresco, notas gourmet de framboesa.": "Frischer Rosé, Gourmet-Noten von Himbeere.",
    "Meia-garrafa do gourmet-champagne EPC.": "Halbe Flasche des Gourmet-Champagners EPC.",
    "A mesma qualidade em lata, para levar a qualquer lugar.": "Dieselbe Qualität in der Dose, für unterwegs.",
    "Para levar": "Für unterwegs", "Meia-garrafa": "Halbe Flasche", "36 meses": "36 Monate",
    /* para empresas */
    "Para empresas": "Für Firmen",
    "Uma experiência de vinho para o seu time ou seus clientes": "Ein Weinerlebnis für Ihr Team oder Ihre Kunden",
    "Eventos corporativos, confraternizações e recepções com curadoria, no local que você preferir.": "Firmenevents, Feiern und Empfänge mit Kuratierung, am Ort Ihrer Wahl.",
    "Conte com um formato sob medida, do aperitivo à harmonização completa.": "Ein maßgeschneidertes Format, vom Aperitif bis zur vollen Speisenbegleitung.",
    "Fale com a gente": "Sprechen Sie uns an",
    "Empresa": "Firma", "Nome da empresa": "Name der Firma",
    "Número de convidados": "Anzahl der Gäste", "ex.: 15": "z. B. 15",
    "Pedir uma proposta": "Angebot anfragen",
    /* localização */
    "Onde estamos": "Wo Sie uns finden", "Localização": "Standort",
    "Atendimento por WhatsApp": "Beratung per WhatsApp",
    "Degustações em restaurantes parceiros na região de Munique": "Verkostungen in Partnerrestaurants im Raum München",
    "Fale conosco": "Kontakt aufnehmen",
    /* newsletter */
    "Receba os próximos eventos em primeira mão e novidades da nossa seleção.": "Erfahren Sie die nächsten Termine zuerst und Neues aus unserer Auswahl.",
    "Seu melhor e-mail": "Ihre E-Mail-Adresse", "Quero receber": "Anmelden",
    /* rodapé */
    "Weinverkostungen als Erlebnis e vinhos bio premiados e exclusivos, em München e Umgebung.": "Weinverkostungen als Erlebnis und prämierte, exklusive Bio-Weine, in München und Umgebung.",
    "Vagas limitadas": "Begrenzte Plätze",
    /* carrinho / drawer */
    "Seu carrinho": "Ihr Warenkorb", "Finalizar compra": "Zur Kasse",
    "inkl. MwSt. · frete e taxas no checkout": "inkl. MwSt. · Versand und Gebühren im Checkout",
    "Seu carrinho está vazio.": "Ihr Warenkorb ist leer.",
    "Descubra nossos vinhos e eventos.": "Entdecken Sie unsere Weine und Events.",
    "remover": "entfernen", "Reserva de evento": "Event-Reservierung",
    "Adicionado ao carrinho": "Zum Warenkorb hinzugefügt", "Reserva adicionada ao carrinho": "Reservierung hinzugefügt",
    "Revise seus itens e finalize com segurança.": "Prüfen Sie Ihre Artikel und schließen Sie sicher ab.",
    "Resumo": "Übersicht", "Frete": "Versand", "calculado no checkout": "im Checkout berechnet",
    "Ao concluir, você faz um pedido com obrigação de pagamento. Venda e entrega condicionadas à verificação de idade.": "Mit dem Abschluss geben Sie eine zahlungspflichtige Bestellung ab. Verkauf und Lieferung nur nach Altersprüfung.",
    "Pedido com obrigação de pagamento": "Zahlungspflichtig bestellen",
    "Pagamento seguro": "Sichere Zahlung",
    "Continuar comprando": "Weiter einkaufen",
    "Pagamento temporariamente indisponível. Tente novamente em breve.": "Zahlung derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.",
    "Redirecionando…": "Weiterleitung…",
    "Contém sulfitos": "Enthält Sulfite",
    /* página de produto */
    "Tinto": "Rotwein", "Branco": "Weißwein", "Espumante": "Schaumwein", "Rosé": "Rosé",
    "Tipo": "Typ", "Região": "Region", "Uvas": "Rebsorten", "Volume": "Volumen", "Preço por litro": "Grundpreis pro Liter",
    "Adicionar ao carrinho": "In den Warenkorb",
    "Formas de pagamento": "Zahlungsarten",
    "Você também pode gostar": "Das könnte Ihnen auch schmecken",
    /* sucesso */
    "Obrigado! Pedido confirmado": "Danke! Bestellung bestätigt",
    "Recebemos seu pedido e você vai receber a confirmação por e-mail. Nos vemos à mesa.": "Wir haben Ihre Bestellung erhalten. Die Bestätigung kommt per E-Mail. Wir sehen uns am Tisch.",
    "Voltar para o início": "Zurück zum Start",
    /* loja */
    "Nossa loja de vinhos": "Unser Weinshop",
    "Vinicultores premiados, de produção controlada e exclusiva. Escolhidos garrafa a garrafa.": "Prämierte Winzer, kontrollierte und exklusive Produktion. Flasche für Flasche ausgewählt.",
    "Todos": "Alle", "Tintos": "Rotweine", "Brancos": "Weißweine", "Rosés": "Rosé", "Espumantes": "Schaumweine",
    "Preços inkl. MwSt. 19%, com Grundpreis por litro. A designação \"bio\" segue a certificação de cada produtor.": "Preise inkl. 19% MwSt., mit Grundpreis pro Liter. Die Bezeichnung „bio“ richtet sich nach der Zertifizierung des jeweiligen Winzers.",
    /* sobre */
    "Uma fonda que virou tradição": "Aus einer Fonda wurde Tradition",
    "A origem": "Der Ursprung", "O nome vem da avó de Ana": "Der Name stammt von Anas Großmutter",
    "La Cueva era a fonda da avó de Ana, na Cidade do México: uma casa de comida caseira que virou ponto de encontro de intelectuais como Diego Rivera e Carlos Fuentes. Gente reunida ao redor de uma mesa, com o que dizer. O vinho sempre foi a desculpa; o encontro, o produto.": "La Cueva war die Fonda von Anas Großmutter in Mexiko-Stadt: ein Ort für hausgemachtes Essen, der zum Treffpunkt für Intellektuelle wie Diego Rivera und Carlos Fuentes wurde. Menschen versammelten sich um einen Tisch und hatten etwas zu sagen. Der Wein war immer der Anlass; die Begegnung das Eigentliche.",
    "Do México à Baviera, mantivemos uma ideia simples: vinho e pensamento andam juntos. Escolhemos vinhos biológicos porque respeitam a terra e o tempo, como as boas conversas.": "Von Mexiko bis Bayern haben wir eine einfache Idee bewahrt: Wein und Denken gehören zusammen. Wir wählen Bio-Weine, weil sie Boden und Zeit respektieren, so wie gute Gespräche.",
    "Essa é a ideia que Ana e Mathias trouxeram para perto de Munique.": "Das ist die Idee, die Ana und Mathias in die Nähe von München gebracht haben.",
    "A família": "Die Familie", "Quem está por trás": "Wer dahintersteht",
    "Mexicana, autora com três livros publicados e formada em Administração na Cidade do México. A voz e a alma da La Cueva.": "Mexikanerin, Autorin von drei Büchern und Betriebswirtin aus Mexiko-Stadt. Die Stimme und Seele von La Cueva.",
    "Alemão, mestre marceneiro e restaurador de móveis. O respeito pelo feito à mão atravessa a marca inteira.": "Deutscher, Schreinermeister und Möbelrestaurator. Der Respekt vor Handarbeit prägt die ganze Marke.",
    "Filha do casal e enóloga. Foi o gatilho da família para entrar no mundo do vinho.": "Tochter des Paares und Önologin. Sie gab der Familie den Anstoß in die Weinwelt.",
    "Vinicultores e enólogos": "Winzer und Önologen",
    "De várias gerações, da França e da Alemanha": "Aus mehreren Generationen, aus Frankreich und Deutschland",
    "Cada vinho vem de famílias vinícolas da França e da Alemanha, com tradição de gerações. Produção controlada e exclusiva, muito premiada. Selecionamos garrafa a garrafa.": "Jeder Wein stammt von Weingüterfamilien aus Frankreich und Deutschland, mit Tradition über Generationen. Kontrollierte und exklusive Produktion, vielfach ausgezeichnet. Wir wählen Flasche für Flasche aus.",
    "Bio de verdade": "Echtes Bio", "Portfólio orgânico, vários com selo Demeter e HVE.": "Biologisches Sortiment, viele mit Demeter- und HVE-Siegel.",
    "Premiado": "Ausgezeichnet", "De família": "Von Familien",
    "Ver a seleção completa": "Zur ganzen Auswahl",
    "Venha para a mesa": "Kommen Sie an den Tisch",
    "Descubra os próximos eventos e garanta sua vaga.": "Entdecken Sie die nächsten Termine und sichern Sie sich Ihren Platz.",
    "Ver eventos": "Termine ansehen",
    /* eventos página */
    "Reserva de grupo": "Gruppenbuchung", "Quer fechar uma data privada?": "Möchten Sie einen privaten Termin buchen?",
    "Aniversários, confraternizações, eventos de empresa. Monte uma degustação privada no local que preferir, com um formato sob medida.": "Geburtstage, Feiern, Firmenevents. Gestalten Sie eine private Verkostung am Ort Ihrer Wahl, in einem maßgeschneiderten Format.",
    "Preencha ao lado e retornamos com uma proposta.": "Füllen Sie nebenstehend aus und wir melden uns mit einem Angebot.",
    "Solicitar reserva": "Reservierung anfragen", "Nome": "Name", "Seu nome": "Ihr Name",
    "Telefone": "Telefon", "Evento de interesse": "Gewünschter Termin", "Selecione um evento": "Termin auswählen",
    "Número de pessoas": "Anzahl der Personen", "ex.: 4": "z. B. 4",
    "Mensagem": "Nachricht", "Conte o que você tem em mente": "Sagen Sie uns, was Sie vorhaben",
    "Enviar solicitação": "Anfrage senden",
    /* contato */
    "Dúvidas, reservas, eventos de empresa ou parcerias com restaurantes. Estamos por aqui.": "Fragen, Reservierungen, Firmenevents oder Partnerschaften mit Restaurants. Wir sind für Sie da.",
    "Envie uma mensagem": "Schreiben Sie uns", "Assunto": "Betreff",
    "Dúvida geral": "Allgemeine Frage", "Evento corporativo": "Firmenevent",
    "Parceria (restaurante)": "Partnerschaft (Restaurant)", "Loja / pedido": "Shop / Bestellung",
    "Como podemos ajudar?": "Wie können wir helfen?", "Enviar": "Senden",
    "Onde nos encontrar": "Wo Sie uns finden",
    "Eventos corporativos: firmen@wmbpro.com": "Firmenevents: firmen@wmbpro.com",
    "Como funcionam nossos eventos": "Wie unsere Events ablaufen",
    "As degustações acontecem em restaurantes parceiros na região de Munique. Cada evento tem seu local, informado no cronograma.": "Die Verkostungen finden in Partnerrestaurants im Raum München statt. Jeder Termin hat seinen Ort, angegeben im Terminplan.",
    "Ver cronograma": "Terminplan ansehen",
    /* blog */
    "Histórias da nossa mesa": "Geschichten von unserem Tisch",
    "Bastidores dos eventos, produtores e a cultura do vinho, sem formalidade.": "Hinter den Kulissen der Events, Winzer und Weinkultur, ganz ohne Förmlichkeit.",
    "2023 · Formato autoral": "2023 · Eigenes Format", "Mai 2024 · Degustação": "Mai 2024 · Verkostung",
    "Jun 2025 · Ao ar livre": "Juni 2025 · Draußen", "Jul 2025 · Festa": "Juli 2025 · Fest",
    "Guia · Iniciantes": "Guide · Einsteiger", "Bastidor · Produtores": "Hinter den Kulissen · Winzer",
    "Kulinarische Radtour em Gröbenzell": "Kulinarische Radtour in Gröbenzell",
    "Weinfest em Gröbenzell": "Weinfest in Gröbenzell",
    "Por onde começar no vinho": "Wie Sie mit Wein beginnen",
    "As famílias por trás das garrafas": "Die Familien hinter den Flaschen",
    "A noite em que México e Alemanha se encontraram na mesma mesa. O formato que virou assinatura da La Cueva.": "Der Abend, an dem Mexiko und Deutschland an einem Tisch zusammenkamen. Das Format, das zur Handschrift von La Cueva wurde.",
    "Uma seleção especial para quem já sabe o que gosta, com rótulos premiados e conversa boa.": "Eine besondere Auswahl für alle, die wissen, was sie mögen, mit prämierten Weinen und guten Gesprächen.",
    "Vinho, comida e bicicleta pela região. Uma forma leve de descobrir novos rótulos.": "Wein, Essen und Fahrrad durch die Region. Eine leichte Art, neue Weine zu entdecken.",
    "A cidade reunida em torno do vinho. Presença da La Cueva com a seleção da temporada.": "Die Stadt versammelt rund um den Wein. La Cueva mit der Auswahl der Saison.",
    "Branco, espumante e tintos macios: um caminho sem medo para quem está descobrindo agora.": "Weiß, Schaumwein und weiche Rote: ein Weg ohne Angst für alle, die gerade entdecken.",
    "Quem faz os vinhos que servimos: vinicultores premiados, de produção exclusiva e controlada.": "Wer die Weine macht, die wir ausschenken: prämierte Winzer mit exklusiver, kontrollierter Produktion.",
    "Novos textos em breve.": "Weitere Texte in Kürze."
  },

  buildRev() { this.rev = {}; for (const k in this.de) if (!(this.de[k] in this.rev)) this.rev[this.de[k]] = k; },
  seg(text, to) {
    const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const lead = m[1], core = m[2], trail = m[3];
    if (!core) return text;
    let t;
    if (to === 'de') t = this.de[core];
    else t = this.rev[core];
    if (t === undefined) return text;
    return lead + t + trail;
  },
  translateTree(root, to) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    for (const n of list) { const v = this.seg(n.nodeValue, to); if (v !== n.nodeValue) n.nodeValue = v; }
    const scope = root.querySelectorAll ? root.querySelectorAll('[placeholder]') : [];
    scope.forEach(el => {
      const p = (el.getAttribute('placeholder') || '').trim();
      const t = to === 'de' ? this.de[p] : this.rev[p];
      if (t) el.setAttribute('placeholder', t);
    });
  },
  setBtn() { const b = document.getElementById('lang-toggle'); if (b) b.textContent = this.lang === 'de' ? 'PT' : 'DE'; },
  apply(to) {
    this.busy = true;
    this.translateTree(document.body, to);
    document.documentElement.lang = to === 'de' ? 'de' : 'pt-BR';
    this.setBtn();
    this.busy = false;
  },
  set(to) { this.lang = to; localStorage.setItem('lc_lang', to); this.apply(to); },
  injectToggle() {
    const bar = document.querySelector('.header-actions');
    if (!bar || document.getElementById('lang-toggle')) return;
    const b = document.createElement('button');
    b.id = 'lang-toggle'; b.type = 'button'; b.className = 'lang-toggle';
    b.textContent = this.lang === 'de' ? 'PT' : 'DE';
    b.title = 'Deutsch / Português';
    b.onclick = () => this.set(this.lang === 'de' ? 'pt' : 'de');
    bar.insertBefore(b, bar.firstChild);
  },
  init() {
    this.buildRev();
    this.injectToggle();
    if (this.lang === 'de') this.apply('de');
    // conteúdo dinâmico (carrinho, filtros da loja) -> re-traduz nós novos
    const obs = new MutationObserver(muts => {
      if (this.busy || this.lang === 'pt') return;
      for (const m of muts) for (const node of m.addedNodes) {
        if (node.nodeType === 1) { this.busy = true; this.translateTree(node, 'de'); this.busy = false; }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
};
