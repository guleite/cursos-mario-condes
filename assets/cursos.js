/* Páginas de venda dos cursos curtos do Coronel Mário Condes.
   Tudo o que muda por curso e não é texto fica no bloco
   <script type="application/json" id="curso-config"> de cada página:
   link do checkout, produto, vídeo da aula grátis e vídeos de depoimento. */
(function(){
  var cfgEl = document.getElementById('curso-config');
  var C = {};
  try{ C = JSON.parse(cfgEl ? cfgEl.textContent : '{}'); }catch(e){ console.error('curso-config inválido', e); }
  var P = C.produto || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ícones ---------- */
  var sprite = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' +
    '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>' +
    '<symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></symbol>' +
    '<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-phone" viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 18.5h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.5M12 7.6v.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>' +
    '</svg>';
  document.body.insertAdjacentHTML('afterbegin', sprite);

  /* ---------- Rastreamento (GTM / Pixel da Meta / GA4) ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(name, params){
    params = params || {};
    try{ window.dataLayer.push(Object.assign({event:name, curso:C.slug || ''}, params)); }catch(e){}
    try{
      if (typeof window.fbq === 'function'){
        if (name === 'ViewContent') fbq('track', 'ViewContent', {content_ids:[P.item_id || C.slug], content_name:P.item_name, value:P.price, currency:'BRL', content_type:'product'});
        else fbq('trackCustom', name, params);
      }
    }catch(e){}
    try{ if (typeof window.gtag === 'function') gtag('event', name, params); }catch(e){}
  }

  /* ---------- Botões de compra: levam ao checkout da Hotmart com UTMs e sck ---------- */
  function checkoutUrl(pos){
    var out = new URLSearchParams();
    try{
      var q = new URLSearchParams(location.search);
      ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','src','sck','fbclid','gclid'].forEach(function(k){ if (q.get(k)) out.set(k, q.get(k)); });
    }catch(e){}
    if (!out.get('sck')) out.set('sck', 'lp_curso_' + (C.slug || 'curso') + '_' + pos);
    return C.checkout + (C.checkout.indexOf('?') > -1 ? '&' : '?') + out.toString();
  }
  var toast;
  function aviso(msg){
    if (!toast){ toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role','status'); document.body.appendChild(toast); }
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function(){ toast.classList.remove('show'); }, 3600);
  }
  document.querySelectorAll('[data-cta]').forEach(function(a){
    var pos = a.getAttribute('data-cta');
    if (C.checkout){
      a.href = checkoutUrl(pos);
      a.target = '_blank'; a.rel = 'noopener';
    }
    a.addEventListener('click', function(){
      track('clique_comprar', {cta_position:pos});
      /* sem link configurado, o botão só rola até a oferta e avisa a equipe */
      if (!C.checkout) aviso('O link do checkout deste curso ainda não foi configurado (curso-config > checkout).');
    });
  });

  /* ---------- Vídeos (YouTube sem cookies, carrega só no clique) ---------- */
  function ligaPlayer(box, id, rotulo){
    var btn = box.querySelector('.player-btn');
    if (!btn) return;
    if (!id){
      var soon = box.querySelector('.player-soon');
      if (soon) soon.hidden = false;
      btn.addEventListener('click', function(){ aviso('O vídeo entra aqui assim que for gravado.'); });
      return;
    }
    btn.addEventListener('click', function(){
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      f.title = rotulo || 'Vídeo';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      box.innerHTML = ''; box.appendChild(f);
      track('video_play', {video_id:id, video_title:rotulo || ''});
    });
  }
  var aula = document.querySelector('[data-aula]');
  if (aula) ligaPlayer(aula, C.aulaYoutube, 'Aula grátis');

  /* Depoimentos em vídeo: aparecem sozinhos quando a lista no config tiver itens com id */
  var vd = document.querySelector('[data-vdepos]');
  var lista = (C.depoimentosYoutube || []).filter(function(d){ return d && d.id; });
  if (vd && lista.length){
    vd.innerHTML = lista.map(function(d, i){
      var thumb = 'https://i.ytimg.com/vi/' + encodeURIComponent(d.id) + '/hq720.jpg';
      return '<figure class="vdepo"><div class="player" data-vd="' + i + '"><img src="' + thumb + '" alt="" loading="lazy">' +
        '<button class="player-btn" type="button" aria-label="Assistir ao depoimento de ' + (d.nome || '') + '"><span class="play-ring"><svg aria-hidden="true"><use href="#i-play"/></svg></span></button></div>' +
        '<figcaption class="vdepo-who"><b>' + (d.nome || '') + '</b><span>' + (d.cargo || '') + '</span></figcaption></figure>';
    }).join('');
    vd.hidden = false;
    vd.querySelectorAll('[data-vd]').forEach(function(box){ var d = lista[+box.getAttribute('data-vd')]; ligaPlayer(box, d.id, 'Depoimento de ' + (d.nome || '')); });
  }

  /* ---------- Documento do topo: uma única animação ao abrir ---------- */
  var doc = document.querySelector('.doc');
  if (doc){
    var rows = doc.querySelectorAll('.doc-row');
    rows.forEach(function(r, i){ r.style.setProperty('--i', i); });
    var tempoLinhas = .45 + rows.length * .14;
    doc.style.setProperty('--md', (tempoLinhas + .1) + 's');
    doc.style.setProperty('--sd', (tempoLinhas + 1.15) + 's');
    var tot = doc.querySelector('[data-from]');
    if (!reduce && 'IntersectionObserver' in window){
      /* "armado": linhas escondidas até o documento aparecer na tela (no celular ele fica abaixo da dobra) */
      var de = tot ? +tot.getAttribute('data-from') : 0, ate = tot ? +tot.getAttribute('data-to') : 0, final = tot ? tot.textContent : '';
      var fmt = function(v){ return 'R$ ' + Math.round(v).toLocaleString('pt-BR') + ',00'; };
      if (tot) tot.textContent = fmt(de);
      doc.classList.add('armed');
      var tocar = function(){
        doc.classList.add('play');
        if (!tot) return;
        var t0 = null;
        setTimeout(function(){
          requestAnimationFrame(function step(t){
            if (!t0) t0 = t;
            var k = Math.min((t - t0) / (rows.length * 140 + 300), 1), e = 1 - Math.pow(1 - k, 3);
            tot.textContent = k < 1 ? fmt(de + (ate - de) * e) : final;
            if (k < 1) requestAnimationFrame(step);
          });
        }, 450);
      };
      var dio = new IntersectionObserver(function(es){
        if (es[0].isIntersecting){ dio.disconnect(); tocar(); }
      }, {threshold:.35});
      dio.observe(doc);
    }
  }

  /* ---------- Perguntas frequentes e rolagem ---------- */
  document.querySelectorAll('.faq details').forEach(function(d){
    d.addEventListener('toggle', function(){ if (d.open) track('faq_open', {question:d.querySelector('summary').textContent.trim()}); });
  });
  var marcas = {50:false, 90:false};
  addEventListener('scroll', function(){
    var h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? scrollY / h * 100 : 0;
    [50, 90].forEach(function(m){ if (!marcas[m] && p >= m){ marcas[m] = true; track('scroll_depth', {percent:m}); } });
  }, {passive:true});

  /* ---------- Barra de compra fixa (celular): some no topo, na oferta e no fim ---------- */
  var dock = document.getElementById('dock');
  if (dock && 'IntersectionObserver' in window){
    var dockBtn = dock.querySelector('a'), vis = new Set();
    var alvos = document.querySelectorAll('.hero, #oferta, .final');
    var atualiza = function(){
      var mostra = vis.size === 0;
      dock.classList.toggle('show', mostra);
      document.body.classList.toggle('dock-on', mostra);
      dock.setAttribute('aria-hidden', mostra ? 'false' : 'true');
      dockBtn.tabIndex = mostra ? 0 : -1;
    };
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); });
      atualiza();
    }, {threshold:0});
    alvos.forEach(function(a){ io.observe(a); });
  }

  document.querySelectorAll('[data-ano]').forEach(function(s){ s.textContent = new Date().getFullYear(); });
  track('ViewContent', {});
  track('view_item', {value:P.price, currency:'BRL', items:[{item_id:P.item_id || C.slug, item_name:P.item_name, price:P.price}]});
})();
