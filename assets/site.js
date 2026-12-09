const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');

menuToggle?.addEventListener('click', () => {
  const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isExpanded));
  menuToggle.setAttribute('aria-label', isExpanded ? 'Ouvrir le menu' : 'Fermer le menu');
  mainNav?.classList.toggle('is-open', !isExpanded);
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Ouvrir le menu');
    mainNav.classList.remove('is-open');
  });
});

const currentYear = document.querySelector('#current-year');
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const quoteForm = document.querySelector('#quote-form');
const quoteSubmitButton = document.querySelector('#quote-submit-email');
const quoteStatus = document.querySelector('#contact-send-note');

if (quoteForm instanceof HTMLFormElement && quoteSubmitButton instanceof HTMLButtonElement) {
  quoteForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!quoteForm.reportValidity()) return;

    const payload = Object.fromEntries(new FormData(quoteForm).entries());
    // Web3Forms recommends client-side navigation when the form is sent with JavaScript.
    delete payload.redirect;

    quoteSubmitButton.disabled = true;
    quoteSubmitButton.setAttribute('aria-busy', 'true');
    if (quoteStatus) {
      quoteStatus.dataset.state = 'sending';
      quoteStatus.textContent = 'Envoi de votre demande en cours…';
    }

    try {
      const response = await fetch(quoteForm.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) {
        throw new Error(result.body?.message || result.message || 'Web3Forms submission failed');
      }
      const siteScript = document.querySelector('script[src*="assets/site.js"]');
      const siteRoot = siteScript ? new URL('../', siteScript.src) : new URL('/', window.location.href);
      window.location.assign(new URL('merci/', siteRoot).href);
    } catch {
      if (quoteStatus) {
        quoteStatus.dataset.state = 'error';
        quoteStatus.textContent = 'L’envoi n’a pas abouti. Veuillez réessayer ou nous appeler au 03 84 44 08 38.';
      }
      quoteSubmitButton.disabled = false;
      quoteSubmitButton.removeAttribute('aria-busy');
    }
  });
}

const lightbox = document.querySelector('#realisation-lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxCaption = document.querySelector('#lightbox-caption');

if (lightbox && lightboxImage && lightboxCaption) {
  const clearLightbox = () => {
    lightboxImage.removeAttribute('src');
    lightboxImage.alt = '';
    lightboxCaption.textContent = '';
  };
  const closeLightbox = () => {
    if (typeof lightbox.close === 'function' && lightbox.open) lightbox.close();
    else lightbox.removeAttribute('open');
    clearLightbox();
  };

  document.querySelectorAll('.realisation-open').forEach((button) => {
    button.addEventListener('click', () => {
      const thumbnail = button.querySelector('img');
      const fullImage = button.dataset.fullImage || thumbnail?.src;
      if (!fullImage) return;
      lightboxImage.src = fullImage;
      lightboxImage.alt = button.dataset.imageAlt || thumbnail?.alt || '';
      lightboxCaption.textContent = button.dataset.caption || 'Installation MB Énergie – Jura';
      if (typeof lightbox.showModal === 'function') lightbox.showModal();
      else lightbox.setAttribute('open', '');
    });
  });

  lightbox.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener('close', clearLightbox);
}

const mapContainer = document.querySelector('#mb-google-map');
const locations = [
  { title: 'MB Énergie — Bletterans', address: '2 Bis rue d’Amont, 39140 Bletterans, France' },
  { title: 'MB Énergie — Tavaux', address: '76 route Nationale, 39500 Tavaux, France' },
];

function showStaticMap() {
  if (!mapContainer || mapContainer.querySelector('iframe')) return;
  const frame = document.createElement('iframe');
  const from = encodeURIComponent(locations[0].address);
  const to = encodeURIComponent(locations[1].address);
  frame.src = `https://maps.google.com/maps?saddr=${from}&daddr=${to}&output=embed`;
  frame.title = 'Carte Google de Bletterans et Tavaux dans le Jura';
  frame.loading = 'lazy';
  frame.referrerPolicy = 'no-referrer-when-downgrade';
  frame.setAttribute('allowfullscreen', '');
  mapContainer.replaceChildren(frame);
}

function initializeMap() {
  if (!mapContainer || !window.google?.maps) {
    showStaticMap();
    return;
  }

  try {
    const maps = window.google.maps;
    const map = new maps.Map(mapContainer, {
      center: { lat: 46.78, lng: 5.48 },
      zoom: 9,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      clickableIcons: false,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#eeeae1' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#625c52' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#f4f1e9' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#d7e0dd' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
      ],
    });
    const bounds = new maps.LatLngBounds();
    const geocoder = new maps.Geocoder();
    let resolved = 0;
    let tilesLoaded = false;
    const fallbackTimer = window.setTimeout(() => {
      if (!tilesLoaded || resolved < locations.length) showStaticMap();
    }, 9000);

    maps.event.addListenerOnce(map, 'tilesloaded', () => {
      tilesLoaded = true;
      if (resolved === locations.length) window.clearTimeout(fallbackTimer);
    });

    locations.forEach(({ title, address }) => {
      geocoder.geocode({ address }, (results, status) => {
        if (status !== 'OK' || !results?.[0]) return;
        const position = results[0].geometry.location;
        new maps.Marker({
          map,
          position,
          title,
          label: { text: 'MB', color: '#ffffff', fontSize: '10px', fontWeight: '700' },
          icon: {
            path: maps.SymbolPath.CIRCLE,
            fillColor: '#f10a42',
            fillOpacity: 1,
            strokeColor: '#fffdf8',
            strokeWeight: 3,
            scale: 16,
          },
        });
        bounds.extend(position);
        resolved += 1;
        if (resolved === locations.length) {
          map.fitBounds(bounds, 64);
          if (tilesLoaded) window.clearTimeout(fallbackTimer);
        }
      });
    });
    window.setTimeout(() => {
      if (resolved === 0) showStaticMap();
    }, 9000);
  } catch {
    showStaticMap();
  }
}

function loadMap() {
  if (!mapContainer) return;
  const config = window.__MANUS_CONFIG__;
  const apiUrl = config?.apiUrl?.replace(/\/+$/, '');
  const browserKey = config?.apiBrowserKey;
  if (!apiUrl || !browserKey) {
    showStaticMap();
    return;
  }

  window.initMBEnergieMap = initializeMap;
  const script = document.createElement('script');
  script.src = `${apiUrl}/v1/maps/proxy/maps/api/js?key=${encodeURIComponent(browserKey)}&callback=initMBEnergieMap&loading=async`;
  script.async = true;
  script.defer = true;
  script.onerror = showStaticMap;
  document.head.append(script);
  window.setTimeout(() => {
    if (!window.google?.maps) showStaticMap();
  }, 10000);
}

loadMap();
