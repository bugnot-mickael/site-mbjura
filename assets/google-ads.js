/* Suivi Google Ads de MB Énergie (balise AW-18607012471)
   - Mode consentement Google : tout est refusé par défaut, jusqu'au choix du visiteur.
   - Petit bandeau « Accepter / Refuser » au premier passage, choix mémorisé.
   - Sur la page /merci (après l'envoi du formulaire de devis), envoie la conversion
     « Envoi de formulaire de lead » une seule fois par visite. */
(function () {
  var AW_ID = 'AW-18607012471';
  var CONVERSION = AW_ID + '/SMwxCPCTkMMdEPf0wahF';
  var STORAGE_KEY = 'mb-consentement-pub';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  function lire(cle, stockage) {
    try { return stockage.getItem(cle); } catch (e) { return null; }
  }
  function ecrire(cle, valeur, stockage) {
    try { stockage.setItem(cle, valeur); } catch (e) { /* stockage indisponible */ }
  }

  var choix = lire(STORAGE_KEY, window.localStorage);
  var etat = choix === 'accepte' ? 'granted' : 'denied';

  gtag('consent', 'default', {
    ad_storage: etat,
    ad_user_data: etat,
    ad_personalization: etat,
    analytics_storage: etat,
    wait_for_update: 500
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('js', new Date());
  gtag('config', AW_ID);

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AW_ID;
  document.head.appendChild(s);

  function majConsentement(accepte) {
    var v = accepte ? 'granted' : 'denied';
    gtag('consent', 'update', {
      ad_storage: v,
      ad_user_data: v,
      ad_personalization: v,
      analytics_storage: v
    });
    ecrire(STORAGE_KEY, accepte ? 'accepte' : 'refuse', window.localStorage);
  }

  function envoyerConversionSiMerci() {
    var surMerci = /\/merci\/?$/.test(window.location.pathname) ||
      document.body.classList.contains('thank-you-page');
    if (!surMerci) return;
    if (lire('mb-conversion-envoyee', window.sessionStorage)) return;
    gtag('event', 'conversion', { send_to: CONVERSION });
    ecrire('mb-conversion-envoyee', '1', window.sessionStorage);
  }

  function afficherBandeau() {
    if (choix === 'accepte' || choix === 'refuse') return;
    var style = document.createElement('style');
    style.textContent =
      '.mb-cookies{position:fixed;left:16px;bottom:16px;z-index:9999;max-width:420px;' +
      'background:#151412;color:#fff;border-radius:14px;padding:16px 18px;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.25);font:14px/1.45 "DM Sans",system-ui,sans-serif}' +
      '.mb-cookies p{margin:0 0 12px}' +
      '.mb-cookies-actions{display:flex;gap:10px;flex-wrap:wrap}' +
      '.mb-cookies button{cursor:pointer;border-radius:999px;padding:9px 18px;font:600 14px/1 "DM Sans",system-ui,sans-serif;border:1px solid rgba(255,255,255,.5);background:transparent;color:#fff}' +
      '.mb-cookies button.mb-accepter{background:var(--signal,#d4631f);border-color:transparent}' +
      '@media (max-width:600px){.mb-cookies{left:10px;right:10px;bottom:10px;max-width:none}}';
    document.head.appendChild(style);

    var bandeau = document.createElement('div');
    bandeau.className = 'mb-cookies';
    bandeau.setAttribute('role', 'dialog');
    bandeau.setAttribute('aria-label', 'Choix des cookies');
    bandeau.innerHTML =
      '<p>Nous utilisons des cookies Google pour mesurer l’efficacité de nos publicités. ' +
      'Vous pouvez les accepter ou les refuser, le site fonctionne dans les deux cas.</p>' +
      '<div class="mb-cookies-actions">' +
      '<button type="button" class="mb-refuser">Refuser</button>' +
      '<button type="button" class="mb-accepter">Accepter</button>' +
      '</div>';
    document.body.appendChild(bandeau);

    bandeau.querySelector('.mb-accepter').addEventListener('click', function () {
      majConsentement(true);
      bandeau.remove();
    });
    bandeau.querySelector('.mb-refuser').addEventListener('click', function () {
      majConsentement(false);
      bandeau.remove();
    });
  }

  function auChargement() {
    envoyerConversionSiMerci();
    afficherBandeau();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', auChargement);
  } else {
    auChargement();
  }
})();
