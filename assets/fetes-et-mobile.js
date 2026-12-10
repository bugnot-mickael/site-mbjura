(function () {
  var DEBUT_BONNE_ANNEE = new Date('2027-01-06T00:00:00');
  var FIN_BANDEAU = new Date('2027-02-01T00:00:00');

  function bandeau() {
    if (new Date() >= FIN_BANDEAU) return;
    var st = document.createElement('style');
    st.textContent =
      '.fetes-bandeau{background:#9e0b2d;color:#fff;text-align:center;padding:10px 14px;font-size:14px;line-height:1.45;position:relative;z-index:5}' +
      '.fetes-bandeau strong{color:#ffd88a;font-weight:700}' +
      '.fetes-bandeau a{color:#fff;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}' +
      '@media(min-width:768px){.fetes-bandeau{font-size:15px}}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.className = 'fetes-bandeau';
    d.setAttribute('role', 'note');
    var base = document.querySelector('script[src*="fetes-et-mobile.js"]');
    var contact = (base && base.getAttribute('src').indexOf('../') === 0) ? '../#contact' : '#contact';
    if (new Date() < DEBUT_BONNE_ANNEE) {
      d.innerHTML = '<span aria-hidden="true">🎄</span> <strong>Joyeuses fêtes de fin d’année&nbsp;!</strong> ' +
        'Et si votre plus beau cadeau se trouvait chez nous&nbsp;? ' +
        '<a href="' + contact + '">Parlons de votre projet</a>';
    } else {
      d.innerHTML = '<span aria-hidden="true">✨</span> <strong>Bonne année 2027&nbsp;!</strong> ' +
        'Toute l’équipe MB Énergie vous souhaite une année bien au chaud. ' +
        '<a href="' + contact + '">Parlons de votre projet</a>';
    }
    var top = document.querySelector('.topline') || document.body.firstElementChild;
    if (top && top.classList.contains('skip-link')) top = top.nextElementSibling;
    document.body.insertBefore(d, top);
  }

  function faqAccordeon() {
    var cards = document.querySelectorAll('.faq-card');
    cards.forEach(function (c) {
      var h = c.querySelector('h3');
      if (!h || c.querySelector('details')) return;
      var det = document.createElement('details');
      var sum = document.createElement('summary');
      sum.className = 'faq-q';
      sum.appendChild(h);
      det.appendChild(sum);
      while (c.firstChild) det.appendChild(c.firstChild);
      c.appendChild(det);
    });
    if (cards.length) {
      var st = document.createElement('style');
      st.textContent =
        '.faq-q{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}' +
        '.faq-q::-webkit-details-marker{display:none}' +
        '.faq-q h3{margin:0!important}' +
        '.faq-q::after{content:"+";font-size:24px;line-height:1;color:#f10a42;flex-shrink:0}' +
        'details[open] > .faq-q::after{content:"–"}' +
        'details[open] > .faq-q{margin-bottom:12px}';
      document.head.appendChild(st);
    }
  }

  function init() { bandeau(); faqAccordeon(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
