/**
 * Datansy shared utilities — loaded (defer) before all other dty-*.js files,
 * so `window.dtyUtils` is always available to them.
 */
(function () {
  'use strict';

  var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  /**
   * Resize a Shopify CDN image via the modern `?width=` query parameter.
   * Strips any legacy `_800x`/`_120x120` filename suffix so URLs never 404
   * (see CONTRIBUTING.md — never hand-build CDN URLs).
   */
  function imageAtWidth(url, width) {
    if (!url) return '';
    try {
      var u = new URL(url, window.location.origin);
      u.pathname = u.pathname.replace(/_(\d+)x(\d+)?(\.[a-z0-9]+)$/i, '$3');
      u.searchParams.set('width', width);
      return u.toString();
    } catch (e) {
      var clean = url.replace(/_(\d+)x(\d+)?(\.[a-z0-9]+)(\?|$)/i, '$3$4');
      if (/[?&]width=\d+/.test(clean)) {
        return clean.replace(/([?&])width=\d+/, '$1width=' + width);
      }
      return clean + (clean.indexOf('?') === -1 ? '?' : '&') + 'width=' + width;
    }
  }

  /**
   * Scroll-reveal: reveals `.dty-reveal` elements once as they enter the
   * viewport. Idempotent — safe to call from multiple page scripts; elements
   * added to the DOM later can be picked up by calling it again.
   */
  function initReveal(root) {
    var scope = root || document;
    var els = scope.querySelectorAll('.dty-reveal:not([data-reveal-bound])');
    if (!els.length) return;

    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      els.forEach(function (el) {
        el.setAttribute('data-reveal-bound', '');
        el.classList.add('is-visible');
      });
      return;
    }

    if (!window._dtyRevealObserver) {
      window._dtyRevealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            window._dtyRevealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    }

    els.forEach(function (el) {
      el.setAttribute('data-reveal-bound', '');
      window._dtyRevealObserver.observe(el);
    });
  }

  function prefersReducedMotion() {
    return !!(reducedMotionQuery && reducedMotionQuery.matches);
  }

  window.dtyUtils = {
    imageAtWidth: imageAtWidth,
    initReveal: initReveal,
    prefersReducedMotion: prefersReducedMotion
  };
})();
