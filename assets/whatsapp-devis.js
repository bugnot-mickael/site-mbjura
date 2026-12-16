(function () {
  var PHONE = '33682301961';
  // Copie de la demande envoyée aussi par mail (même boîte que le formulaire de devis) : « Demande WhatsApp »
  var WEB3FORMS_KEY = '89c6cf85-7311-4d56-b4c8-b324303f5b3d';

  var css = '' +
    '.wd-overlay{position:fixed;inset:0;background:rgba(23,22,20,.55);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:0}' +
    '@media(min-width:640px){.wd-overlay{align-items:center;padding:16px}}' +
    '.wd-box{background:#fffdf8;color:#211f1b;width:100%;max-width:440px;max-height:92vh;overflow-y:auto;border-radius:16px 16px 0 0;padding:20px 20px 24px;font-family:inherit;box-sizing:border-box}' +
    '@media(min-width:640px){.wd-box{border-radius:16px}}' +
    '.wd-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:4px}' +
    '.wd-title{font-size:20px;font-weight:700;margin:0}' +
    '.wd-sub{font-size:14px;color:#5f5e5a;margin:0 0 8px}' +
    '.wd-close{background:none;border:none;font-size:28px;line-height:1;cursor:pointer;color:#5f5e5a;padding:4px 8px}' +
    '.wd-box label{display:block;font-size:14px;font-weight:600;margin:14px 0 6px}' +
    '.wd-box select,.wd-box input{width:100%;box-sizing:border-box;height:46px;border:1px solid #d3d1c7;border-radius:10px;padding:0 12px;font-size:16px;background:#fff;color:#211f1b}' +
    '.wd-box select:focus,.wd-box input:focus{outline:2px solid #f10a42;outline-offset:1px}' +
    '.wd-err{color:#c0002e;font-size:13px;margin-top:4px;min-height:0}' +
    '.wd-row{display:grid;grid-template-columns:120px 1fr;gap:10px}' +
    '.wd-hint{font-size:13px;color:#5f5e5a;margin-top:4px}' +
    '.wd-send{width:100%;margin-top:20px;height:50px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}' +
    '.wd-send:hover{background:#1ebe5a}' +
    '.wd-skip{display:block;text-align:center;margin-top:12px;font-size:14px;color:#5f5e5a;text-decoration:underline}';

  function waUrl(text) {
    return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
  }

  function select(id, opts) {
    return '<select id="' + id + '"><option value="">Choisir…</option>' +
      opts.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select><div class="wd-err" id="' + id + '-err"></div>';
  }

  function build() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var ov = document.createElement('div');
    ov.className = 'wd-overlay';
    ov.style.display = 'none';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'wd-title');
    ov.innerHTML =
      '<div class="wd-box">' +
      '<div class="wd-head"><p class="wd-title" id="wd-title">Demande de devis</p>' +
      '<button type="button" class="wd-close" aria-label="Fermer">&times;</button></div>' +
      '<p class="wd-sub">Quelques questions rapides, puis WhatsApp s\'ouvre avec votre message prêt à envoyer.</p>' +
      '<label for="wd-nom">Votre nom</label><input id="wd-nom" type="text" autocomplete="name" placeholder="Nom et prénom"><div class="wd-err" id="wd-nom-err"></div>' +
      '<label for="wd-tel">Votre téléphone</label><input id="wd-tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="06 12 34 56 78"><div class="wd-err" id="wd-tel-err"></div>' +
      '<label for="wd-projet">Votre projet</label>' +
      select('wd-projet', ['Poêle à granulés', 'Poêle à bois', 'Chaudière granulés', 'Chaudière bois', 'Entretien / ramonage']) +
      '<label for="wd-chauffage">Chauffage actuel</label>' +
      select('wd-chauffage', ['Électrique', 'Fuel', 'Gaz', 'Bois', 'Granulés', 'Autre']) +
      '<label for="wd-surface">Surface à chauffer</label>' +
      select('wd-surface', ['Moins de 80 m²', '80 à 120 m²', '120 à 180 m²', 'Plus de 180 m²']) +
      '<label for="wd-cp">Code postal et commune</label>' +
      '<div class="wd-row"><input id="wd-cp" type="text" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="Code postal" aria-label="Code postal">' +
      '<select id="wd-ville" aria-label="Commune" disabled><option value="">Commune…</option></select></div>' +
      '<div class="wd-hint" id="wd-hint"></div><div class="wd-err" id="wd-ville-err"></div>' +
      '<label for="wd-delai">Délai du projet</label>' +
      select('wd-delai', ['Dès que possible', 'Dans 6 mois', 'Dans 1 an', 'Plus d\'1 an']) +
      '<button type="button" class="wd-send">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>' +
      'Envoyer sur WhatsApp</button>' +
      '<a href="' + waUrl('Bonjour MB Énergie, je souhaiterais des renseignements.') + '" target="_blank" rel="noopener noreferrer" class="wd-skip">Écrire directement sans répondre</a>' +
      '</div>';
    document.body.appendChild(ov);

    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      ov.style.display = 'flex';
      document.body.style.overflow = 'hidden';
      setTimeout(function () { ov.querySelector('#wd-projet').focus(); }, 50);
    }
    function close() {
      ov.style.display = 'none';
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.wd-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.style.display !== 'none') close(); });
    ov.querySelector('.wd-skip').addEventListener('click', close);

    ['wd-nom', 'wd-tel', 'wd-projet', 'wd-chauffage', 'wd-surface', 'wd-delai'].forEach(function (id) {
      ov.querySelector('#' + id).addEventListener('input', function () { ov.querySelector('#' + id + '-err').textContent = ''; });
    });

    var cp = ov.querySelector('#wd-cp');
    var ville = ov.querySelector('#wd-ville');
    var hint = ov.querySelector('#wd-hint');
    var manual = false;
    ville.addEventListener('change', function () { ov.querySelector('#wd-ville-err').textContent = ''; });
    function setManual() {
      manual = true;
      var inp = document.createElement('input');
      inp.id = 'wd-ville'; inp.type = 'text'; inp.placeholder = 'Votre commune'; inp.setAttribute('aria-label', 'Commune');
      inp.addEventListener('input', function () { ov.querySelector('#wd-ville-err').textContent = ''; });
      ville.replaceWith(inp); ville = inp;
    }
    cp.addEventListener('input', function () {
      cp.value = cp.value.replace(/\D/g, '').slice(0, 5);
      ov.querySelector('#wd-ville-err').textContent = '';
      hint.textContent = '';
      if (manual) return;
      ville.innerHTML = '<option value="">Commune…</option>';
      ville.disabled = true;
      if (cp.value.length < 5) return;
      var code = cp.value;
      hint.textContent = 'Recherche des communes…';
      fetch('https://geo.api.gouv.fr/communes?codePostal=' + code + '&fields=nom')
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (res) {
          if (cp.value !== code) return;
          hint.textContent = '';
          if (!res.length) { hint.textContent = 'Code postal introuvable, vérifiez-le.'; return; }
          res.sort(function (x, y) { return x.nom.localeCompare(y.nom, 'fr'); });
          res.forEach(function (c) {
            var o = document.createElement('option');
            o.value = c.nom; o.textContent = c.nom;
            ville.appendChild(o);
          });
          ville.disabled = false;
          if (res.length === 1) ville.value = res[0].nom; else ville.focus();
        })
        .catch(function () { if (cp.value === code) { hint.textContent = ''; setManual(); } });
    });

    ov.querySelector('.wd-send').addEventListener('click', function () {
      var v = {}, ok = true;
      ['wd-nom', 'wd-tel', 'wd-projet', 'wd-chauffage', 'wd-surface', 'wd-ville', 'wd-delai'].forEach(function (id) {
        v[id] = ov.querySelector('#' + id).value.trim();
        if (id === 'wd-ville' && cp.value.length !== 5) v[id] = '';
        if (id === 'wd-tel' && v[id].replace(/\D/g, '').length < 9) v[id] = '';
        if (!v[id]) {
          ov.querySelector('#' + id + '-err').textContent = id === 'wd-ville' ? (cp.value.length !== 5 ? 'Indiquez votre code postal' : 'Choisissez votre commune') :
            id === 'wd-nom' ? 'Indiquez votre nom' : id === 'wd-tel' ? 'Indiquez votre numéro' : 'Choisissez une réponse';
          ok = false;
        }
      });
      if (!ok) return;
      var msg = 'Bonjour MB Énergie, je suis ' + v['wd-nom'] + ' et je souhaiterais un devis.\n' +
        '• Projet : ' + v['wd-projet'] + '\n' +
        '• Chauffage actuel : ' + v['wd-chauffage'] + '\n' +
        '• Surface : ' + v['wd-surface'] + '\n' +
        '• Commune : ' + v['wd-ville'] + ' (' + cp.value + ')' + '\n' +
        '• Délai : ' + v['wd-delai'];
      window.open(waUrl(msg), '_blank', 'noopener');
      // copie par mail, pour qu'elle arrive aussi dans les RDV à prendre de Bonjour Mickael
      try {
        fetch('https://api.web3forms.com/submit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'Nouvelle demande de devis – WhatsApp', from_name: 'Site mbjura.fr (WhatsApp)',
            'Nom': v['wd-nom'], 'Téléphone': v['wd-tel'], 'Code postal': cp.value, 'Ville': v['wd-ville'], 'Chauffage actuel': v['wd-chauffage'],
            'Projet': v['wd-projet'], 'Surface': v['wd-surface'], 'Délai': v['wd-delai'], 'Message': 'Demande envoyée par WhatsApp' }) }).catch(function () {});
      } catch (e) {}
      close();
    });

    return open;
  }

  function init() {
    var open = null;
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
      if (!a || a.classList.contains('wd-skip')) return;
      e.preventDefault();
      if (!open) open = build();
      open();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
