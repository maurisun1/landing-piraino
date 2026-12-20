/**
 * GA4 + Microsoft Clarity, loaded only after cookie consent (GDPR).
 *
 * Set IDs after creating the free properties:
 * - GA4_MEASUREMENT_ID: https://analytics.google.com (Admin → Data streams → Web → G-XXXXXXXX)
 * - CLARITY_ID: https://clarity.microsoft.com (project settings)
 */
(function () {
  var GA4_MEASUREMENT_ID = 'G-68WK7YT5CX';
  var CLARITY_ID = 'yrmwn6l8qe';
  var STORAGE_KEY = 'mp_analytics_consent';
  var CONSENT_VERSION = '2';

  function hasGa4() {
    return typeof GA4_MEASUREMENT_ID === 'string' && /^G-[A-Z0-9]+$/i.test(GA4_MEASUREMENT_ID);
  }

  function hasClarity() {
    return typeof CLARITY_ID === 'string' && /^[a-zA-Z0-9]{8,}$/.test(CLARITY_ID);
  }

  function hasAnyTool() {
    return hasGa4() || hasClarity();
  }

  function getConsent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || data.v !== CONSENT_VERSION) return null;
      return data.choice === 'accepted' ? 'accepted' : data.choice === 'rejected' ? 'rejected' : null;
    } catch (e) {
      return null;
    }
  }

  function setConsent(choice) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ v: CONSENT_VERSION, choice: choice, t: Date.now() })
      );
    } catch (e) {}
  }

  function loadGa4() {
    if (!hasGa4() || window.__mpGa4Loaded) return;
    window.__mpGa4Loaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function () {
        window.dataLayer.push(arguments);
      };
    window.gtag('js', new Date());
    window.gtag('config', GA4_MEASUREMENT_ID, {
      anonymize_ip: true,
      send_page_view: true
    });

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_MEASUREMENT_ID);
    document.head.appendChild(s);
  }

  function loadClarity() {
    if (!hasClarity() || window.__mpClarityLoaded) return;
    window.__mpClarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  function loadAnalytics() {
    loadGa4();
    loadClarity();
  }

  function trackEvent(name, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
      }
    } catch (e) {}
  }

  function clarityEvent(name) {
    try {
      window.clarity && window.clarity('event', name);
    } catch (e) {}
  }

  function bindConversionHooks() {
    document.addEventListener(
      'submit',
      function (e) {
        var form = e.target;
        if (!form || form.tagName !== 'FORM') return;
        trackEvent('generate_lead', { method: 'form' });
        trackEvent('lead_form_submit');
        clarityEvent('lead_form_submit');
      },
      true
    );

    document.addEventListener(
      'click',
      function (e) {
        var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (/wa\.me|whatsapp/i.test(href)) {
          trackEvent('whatsapp_click', { method: 'whatsapp' });
          clarityEvent('whatsapp_click');
          return;
        }
        if (/^tel:/i.test(href)) {
          trackEvent('phone_click', { method: 'phone' });
          clarityEvent('phone_click');
        }
      },
      true
    );
  }

  function hideBanner(el) {
    if (!el) return;
    el.classList.add('mp-cookie-hide');
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 280);
  }

  function showBanner() {
    if (document.getElementById('mp-cookie-banner')) return;

    var style = document.createElement('style');
    style.textContent =
      '#mp-cookie-banner{position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:720px;margin:0 auto;background:#111;color:#f6f1e9;border:1px solid rgba(246,241,233,.12);border-radius:999px;padding:8px 10px 8px 14px;box-shadow:0 10px 28px rgba(0,0,0,.28);font-family:Inter,system-ui,sans-serif;display:flex;align-items:center;gap:10px;transform:translateY(0);opacity:1;transition:opacity .25s ease,transform .25s ease}' +
      '#mp-cookie-banner.mp-cookie-hide{opacity:0;transform:translateY(10px)}' +
      '#mp-cookie-banner p{margin:0;flex:1;min-width:0;font-size:11px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgba(246,241,233,.92)}' +
      '#mp-cookie-banner a{color:#fff;text-decoration:underline;text-underline-offset:2px}' +
      '#mp-cookie-banner .mp-cookie-actions{display:flex;flex-shrink:0;gap:6px}' +
      '#mp-cookie-banner button{appearance:none;border:0;cursor:pointer;border-radius:999px;padding:7px 11px;font-size:11px;font-weight:600;line-height:1}' +
      '#mp-cookie-banner .mp-cookie-accept{background:#dc1c2e;color:#fff}' +
      '#mp-cookie-banner .mp-cookie-reject{background:transparent;color:#f6f1e9;border:1px solid rgba(246,241,233,.35)}' +
      '@media (max-width:560px){#mp-cookie-banner{border-radius:12px;padding:10px 12px;flex-wrap:wrap}#mp-cookie-banner p{white-space:normal;overflow:visible;text-overflow:unset;width:100%}}';
    document.head.appendChild(style);

    var banner = document.createElement('div');
    banner.id = 'mp-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Preferenze cookie');
    banner.innerHTML =
      '<p>Uso cookie tecnici e, solo se accetti, cookie statistici (Google Analytics, Microsoft Clarity) per migliorare il sito. <a href="/privacy/">Privacy e cookie</a></p>' +
      '<div class="mp-cookie-actions">' +
      '<button type="button" class="mp-cookie-accept">Accetta</button>' +
      '<button type="button" class="mp-cookie-reject">Rifiuta</button>' +
      '</div>';

    banner.querySelector('.mp-cookie-accept').addEventListener('click', function () {
      setConsent('accepted');
      loadAnalytics();
      hideBanner(banner);
    });
    banner.querySelector('.mp-cookie-reject').addEventListener('click', function () {
      setConsent('rejected');
      hideBanner(banner);
    });

    document.body.appendChild(banner);
  }

  /* ---- Moduli contatto: anti-spam + invio a Make senza lasciare il sito ---- */
  var LEAD_HOOK = 'https://hook.eu1.make.com/9otimr9gder4hhqb5mlbfh3fql6qqhxj';
  var LEAD_KNOWN = ['landing', 'intento', 'nome', 'telefono', 'email', 'zona', 'tipologia', 'superficie',
    'budget', 'tempistiche', 'messaggio', 'privacy'];
  var LEAD_SKIP = ['_subject', '_gotcha', 'button', 'submit'];

  function isLeadForm(form) {
    return form && form.tagName === 'FORM' && /hook\.eu1\.make\.com|formspree\.io/i.test(form.getAttribute('action') || '');
  }

  function leadPayload(form) {
    var fd = new FormData(form);
    var out = { pagina: location.pathname, sito: 'mauriziopiraino.it' };
    var extra = [];
    fd.forEach(function (value, key) {
      if (typeof value !== 'string') return;
      value = value.trim();
      if (key === '_gotcha') { if (value) out.hp = value; return; }
      if (!value || LEAD_SKIP.indexOf(key) !== -1) return;
      if (LEAD_KNOWN.indexOf(key) !== -1) { out[key] = out[key] ? out[key] + ', ' + value : value; return; }
      extra.push(key + ': ' + value);
    });
    if (extra.length) out.altro = extra.join(' | ');
    return out;
  }

  // Usata anche da script di pagina (es. /check/)
  window.mpSendLead = function (form) {
    return fetch(LEAD_HOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leadPayload(form))
    });
  };

  function addHoneypots() {
    var forms = document.querySelectorAll('form');
    for (var i = 0; i < forms.length; i++) {
      var f = forms[i];
      if (!isLeadForm(f) || f.querySelector('input[name="_gotcha"]')) continue;
      var hp = document.createElement('input');
      hp.type = 'text';
      hp.name = '_gotcha';
      hp.tabIndex = -1;
      hp.autocomplete = 'off';
      hp.setAttribute('aria-hidden', 'true');
      hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
      f.appendChild(hp);
    }
  }

  function bindAjaxForms() {
    // Fase "bubble": se un altro script ha già gestito l'invio (preventDefault), non intervenire.
    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (!isLeadForm(form) || e.defaultPrevented) return;
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;
      window.mpSendLead(form)
        .then(function (res) {
          if (!res.ok) throw new Error('submit failed');
          var dest = form.getAttribute('data-redirect') || '/grazie/';
          if (!/^\/[a-z0-9\-\/]*$/i.test(dest)) dest = '/grazie/';
          window.setTimeout(function () {
            window.location.href = dest;
          }, 300);
        })
        .catch(function () {
          if (btn) btn.disabled = false;
          window.alert('Invio non riuscito. Scrivimi su WhatsApp: 351 458 1993');
        });
    });
  }

  /* ---- Link "Preferenze cookie" nel footer ---- */
  function addCookiePrefsLink() {
    var footer = document.querySelector('footer');
    if (!footer || document.getElementById('mp-cookie-prefs')) return;
    var a = document.createElement('button');
    a.type = 'button';
    a.id = 'mp-cookie-prefs';
    a.textContent = 'Preferenze cookie';
    a.style.cssText = 'display:inline-block;margin:10px 0 0;padding:0;border:0;background:none;cursor:pointer;font:inherit;font-size:12px;color:inherit;text-decoration:underline';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (err) {}
      window.location.reload();
    });
    var holder = footer.querySelector('.footer-links') || footer.querySelector('.wrap') || footer;
    holder.appendChild(a);
  }

  function init() {
    addHoneypots();
    bindAjaxForms();
    addCookiePrefsLink();
    if (!hasAnyTool()) return;
    bindConversionHooks();
    var consent = getConsent();
    if (consent === 'accepted') {
      loadAnalytics();
      return;
    }
    if (consent === 'rejected') return;
    window.setTimeout(showBanner, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
