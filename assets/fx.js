/* Movimento do site: GSAP + ScrollTrigger (rolagem) e Motion (molas no toque/mouse).
   Respeita prefers-reduced-motion: sem ele não anima nada e o conteúdo fica visível. */
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  gsap.registerPlugin(ScrollTrigger);
  var M = window.Motion;
  var spring = { type: 'spring', stiffness: 420, damping: 32 };

  // Título do hero: palavra a palavra, subindo de uma máscara.
  $('[data-split]').forEach(function (el) {
    var words = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      var wrapTxt = function (txt, host, cls) {
        txt.split(/(\s+)/).forEach(function (w) {
          if (!w.trim()) { host.appendChild(document.createTextNode(w)); return; }
          var m = document.createElement('span'); m.className = 'w'; m.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em';
          var i = document.createElement('span'); i.className = 'wi'; i.style.display = 'inline-block'; i.textContent = w; if (cls) i.className += ' ' + cls;
          m.appendChild(i); host.appendChild(m); words.push(i);
        });
      };
      if (n.nodeType === 3) { var f = document.createDocumentFragment(); wrapTxt(n.textContent, f); el.replaceChild(f, n); }
      else if (n.nodeName === 'EM') { var t = n.textContent; n.textContent = ''; wrapTxt(t, n); }
    });
    gsap.from(words, { yPercent: 115, rotate: 4, duration: 1.05, ease: 'expo.out', stagger: .07, delay: .15 });
  });

  gsap.from('.hero .mono, .hero .lead, .hero .actions > *', { y: 28, opacity: 0, filter: 'blur(8px)', duration: .9, ease: 'power3.out', stagger: .12, delay: .55 });
  gsap.from('.nav', { y: -30, opacity: 0, duration: .8, ease: 'power3.out', delay: .1 });

  // Brilhos respirando.
  $('.glow').forEach(function (g, i) {
    gsap.to(g, { x: (i % 2 ? -1 : 1) * 60, y: 30, scale: 1.12, duration: 7 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });

  // Ondas: deriva contínua, camadas em velocidades diferentes.
  $('.wave path').forEach(function (p, i) {
    gsap.fromTo(p, { x: 0 }, { x: -1200, duration: 22 - i * 5, ease: 'none', repeat: -1 });
  });
  $('.wave').forEach(function (w) {
    gsap.fromTo(w, { yPercent: 18 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
  });

  // Faixa de tecnologias: loop infinito que acelera com a rolagem.
  $('.marquee__in').forEach(function (m) {
    var tw = gsap.to(m, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ onUpdate: function (s) { gsap.to(tw, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 350, 6), duration: .2, overwrite: true }); gsap.to(tw, { timeScale: 1, duration: 1.2, delay: .2 }); } });
  });

  // Títulos e blocos entram ao rolar.
  $('h2').forEach(function (h) {
    gsap.from(h, { y: 60, opacity: 0, clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $('.reveal').forEach(function (el) {
    gsap.from(el, { y: 48, opacity: 0, filter: 'blur(10px)', duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $('.cols > div, .exp').forEach(function (el, i) {
    gsap.from(el, { y: 36, opacity: 0, duration: .8, ease: 'power3.out', delay: (i % 4) * .06, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  $('.tech li').forEach(function (li, i) {
    gsap.from(li, { y: 14, opacity: 0, duration: .5, ease: 'power2.out', delay: i * .05, scrollTrigger: { trigger: li.closest('.row'), start: 'top 75%' } });
  });

  // Prints: parallax interno + escala ao entrar.
  $('.row__media').forEach(function (m) {
    var img = m.querySelector('img');
    gsap.from(m, { scale: .92, y: 70, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 92%' } });
    if (img) { gsap.set(img, { scale: 1.14 }); gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } }); }
  });

  // Item ativo no menu conforme a seção.
  $('section[id]').forEach(function (s) {
    var a = document.querySelector('.nav a[href="#' + s.id + '"]');
    if (!a) return;
    ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: function (st) { a.classList.toggle('on', st.isActive); } });
  });

  if (!M || !fine) return;

  // Mola no toque (feedback imediato) e botões magnéticos.
  $('.btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      M.animate(b, { x: (e.clientX - r.left - r.width / 2) * .22, y: (e.clientY - r.top - r.height / 2) * .35 }, spring);
    });
    b.addEventListener('pointerleave', function () { M.animate(b, { x: 0, y: 0, scale: 1 }, spring); });
    b.addEventListener('pointerdown', function () { M.animate(b, { scale: .94 }, spring); });
    b.addEventListener('pointerup', function () { M.animate(b, { scale: 1 }, spring); });
  });

  // Prints inclinam em 3D acompanhando o mouse.
  $('.row__media').forEach(function (m) {
    m.style.transformPerspective = '900px';
    m.addEventListener('pointermove', function (e) {
      var r = m.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      M.animate(m, { rotateY: px * 9, rotateX: -py * 9 }, spring);
    });
    m.addEventListener('pointerleave', function () { M.animate(m, { rotateX: 0, rotateY: 0 }, spring); });
  });

  // Foco de luz que segue o mouse no hero.
  var spot = document.querySelector('.spot');
  if (spot) {
    var qx = gsap.quickTo(spot, 'x', { duration: .6, ease: 'power3' }), qy = gsap.quickTo(spot, 'y', { duration: .6, ease: 'power3' });
    document.querySelector('.hero').addEventListener('pointermove', function (e) {
      var r = e.currentTarget.getBoundingClientRect(); qx(e.clientX - r.left); qy(e.clientY - r.top);
    });
  }
})();
