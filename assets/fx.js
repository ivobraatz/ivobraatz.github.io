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

  gsap.from('.hero .mono, .hero .lead, .hero .actions > *', { y: 28, opacity: 0, duration: .9, ease: 'power3.out', stagger: .12, delay: .55 });
  gsap.from('.nav', { y: -30, opacity: 0, duration: .8, ease: 'power3.out', delay: .1 });

  // Faixa de tecnologias: loop infinito que acelera com a rolagem.
  $('.marquee__in').forEach(function (m) {
    gsap.to(m, { xPercent: -50, duration: 45, ease: 'none', repeat: -1 });
  });

  // Títulos e blocos entram ao rolar.
  $('h2').forEach(function (h) {
    gsap.from(h, { y: 60, opacity: 0, clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $('.reveal').forEach(function (el) {
    gsap.from(el, { y: 48, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $('.cols > div, .exp').forEach(function (el, i) {
    gsap.from(el, { y: 36, opacity: 0, duration: .8, ease: 'power3.out', delay: (i % 4) * .06, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  $('.tech li').forEach(function (li, i) {
    gsap.from(li, { y: 14, opacity: 0, duration: .5, ease: 'power2.out', delay: i * .05, scrollTrigger: { trigger: li.closest('.row'), start: 'top 75%' } });
  });

  // Prints: parallax interno + escala ao entrar.
  $('.row__media').forEach(function (m) {
    gsap.from(m, { y: 50, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: m, start: 'top 92%' } });
  });

  // Item ativo no menu conforme a seção.
  $('section[id]').forEach(function (s) {
    var a = document.querySelector('.nav a[href="#' + s.id + '"]');
    if (!a) return;
    ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: function (st) { a.classList.toggle('on', st.isActive); } });
  });


})();
