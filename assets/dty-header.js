/**
 * Datansy Header — mega menu, mobile nav, predictive search, cart drawer
 */
(function () {
  'use strict';

  var settings = window.dtySettings || {};

  /* Shopify CDN image resize — shared implementation in dty-utils.js
     (loaded before this file; see theme.liquid script order). */
  function cartImageAtWidth(url, width) {
    return window.dtyUtils.imageAtWidth(url, width);
  }

  /* Keep Tab focus inside an open drawer; returns a release function. */
  function trapFocus(container, initialFocus) {
    var lastFocused = document.activeElement;
    var selector = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

    function handler(e) {
      if (e.key !== 'Tab') return;
      var focusables = Array.prototype.filter.call(
        container.querySelectorAll(selector),
        function (el) { return el.offsetParent !== null; }
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    container.addEventListener('keydown', handler);
    if (initialFocus && initialFocus.focus) initialFocus.focus();

    return function release() {
      container.removeEventListener('keydown', handler);
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    };
  }

  /* Graceful fallback for broken images theme-wide. The `error` event does not
     bubble, so we listen in the capture phase and swap the browser's broken-image
     chrome for a neutral placeholder treatment. */
  document.addEventListener('error', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'IMG' || el.dataset.imgFallback) return;
    el.dataset.imgFallback = '1';
    el.removeAttribute('srcset');
    el.classList.add('dty-img-broken');
  }, true);

  /* ---- Mega menu (desktop hover) ---- */
  function initMegaMenu() {
    var items = document.querySelectorAll('[data-mega-menu-item]');
    var closeTimer;

    items.forEach(function (item) {
      item.addEventListener('mouseenter', function () {
        clearTimeout(closeTimer);
        items.forEach(function (i) { i.classList.remove('is-open'); });
        item.classList.add('is-open');
      });

      item.addEventListener('mouseleave', function () {
        closeTimer = setTimeout(function () {
          item.classList.remove('is-open');
        }, 150);
      });

      item.addEventListener('focusin', function () {
        items.forEach(function (i) { i.classList.remove('is-open'); });
        item.classList.add('is-open');
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-mega-menu-item]')) {
        items.forEach(function (i) { i.classList.remove('is-open'); });
      }
    });
  }

  /* ---- Mobile navigation drill-down ---- */
  function initMobileNav() {
    var nav = document.getElementById('DtyMobileNav');
    var overlay = document.getElementById('DtyOverlay');
    var openBtn = document.querySelector('[data-mobile-nav-open]');
    var closeBtn = document.querySelector('[data-mobile-nav-close]');
    if (!nav || !openBtn) return;

    var panels = nav.querySelectorAll('[data-mobile-panel]');
    var panelStack = ['root'];

    var releaseNavTrap = null;

    function openNav() {
      nav.classList.add('is-open');
      overlay.classList.add('is-active');
      document.body.classList.add('drawer-open');
      openBtn.setAttribute('aria-expanded', 'true');
      releaseNavTrap = trapFocus(nav, closeBtn);
    }

    function closeNav() {
      nav.classList.remove('is-open');
      overlay.classList.remove('is-active');
      document.body.classList.remove('drawer-open');
      openBtn.setAttribute('aria-expanded', 'false');
      panelStack = ['root'];
      showPanel('root');
      if (releaseNavTrap) { releaseNavTrap(); releaseNavTrap = null; }
    }

    function showPanel(panelId) {
      panels.forEach(function (panel) {
        var id = panel.dataset.mobilePanel;
        panel.classList.remove('is-active', 'is-previous');
        if (id === panelId) {
          panel.classList.add('is-active');
        } else if (panelStack.indexOf(id) === panelStack.length - 2) {
          panel.classList.add('is-previous');
        }
      });
    }

    openBtn.addEventListener('click', openNav);
    if (closeBtn) closeBtn.addEventListener('click', closeNav);
    if (overlay) overlay.addEventListener('click', function () {
      closeNav();
      closeCart();
    });

    nav.querySelectorAll('[data-mobile-nav-next]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var target = btn.dataset.mobileNavNext;
        panelStack.push(target);
        showPanel(target);
      });
    });

    nav.querySelectorAll('[data-mobile-nav-back]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (panelStack.length > 1) {
          panelStack.pop();
          showPanel(panelStack[panelStack.length - 1]);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeNav();
        closeCart();
      }
    });
  }

  /* ---- Mobile search toggle ---- */
  function initMobileSearch() {
    var toggle = document.querySelector('[data-mobile-search-toggle]');
    var bar = document.querySelector('[data-mobile-search-bar]');
    if (!toggle || !bar) return;

    toggle.addEventListener('click', function () {
      var visible = bar.classList.toggle('is-visible');
      toggle.setAttribute('aria-expanded', visible);
      if (visible) {
        var input = bar.querySelector('input[type="search"]');
        if (input) input.focus();
      }
    });
  }

  /* ---- Localization dropdown ---- */
  function initLocalization() {
    document.querySelectorAll('[data-localization]').forEach(function (wrap) {
      var toggle = wrap.querySelector('[data-localization-toggle]');
      var dropdown = wrap.querySelector('[data-localization-dropdown]');
      var form = wrap.querySelector('[data-localization-form]');
      if (!toggle) return;

      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = wrap.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', isOpen);
      });

      if (dropdown) {
        dropdown.addEventListener('click', function (e) {
          e.stopPropagation();
        });
      }

      if (form) {
        var countrySelect = form.querySelector('[data-localization-country]');
        var languageSelect = form.querySelector('[data-localization-language]');

        function autoSubmit() {
          if (window.dtySettings && window.dtySettings.localizationAutoSubmit === false) return;
          form.submit();
        }

        if (countrySelect) {
          countrySelect.addEventListener('change', autoSubmit);
        }
        if (languageSelect) {
          languageSelect.addEventListener('change', autoSubmit);
        }
      }
    });

    document.addEventListener('click', function () {
      document.querySelectorAll('[data-localization].is-open').forEach(function (wrap) {
        wrap.classList.remove('is-open');
        var t = wrap.querySelector('[data-localization-toggle]');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- Predictive search ---- */
  function initPredictiveSearch() {
    document.querySelectorAll('[data-predictive-search]').forEach(function (form) {
      var input = form.querySelector('input[type="search"]');
      var results = form.querySelector('[data-predictive-results]');
      if (!input || !results) return;

      var debounceTimer;

      input.addEventListener('input', function () {
        clearTimeout(debounceTimer);
        var query = input.value.trim();
        if (query.length < 2) {
          results.classList.remove('is-visible');
          results.innerHTML = '';
          return;
        }

        debounceTimer = setTimeout(function () {
          /* Skeleton rows while the first query is in flight (later queries
             keep the previous results on screen until fresh ones arrive) */
          if (!results.innerHTML.trim()) {
            var skeletonRow = '<div class="dty-predictive-search__skeleton">' +
              '<span class="dty-skeleton dty-skeleton--thumb"></span>' +
              '<span class="dty-skeleton dty-skeleton--line"></span>' +
              '</div>';
            results.innerHTML = skeletonRow + skeletonRow + skeletonRow;
            results.classList.add('is-visible');
          }
          fetch(settings.routes.predictiveSearchUrl + '?q=' + encodeURIComponent(query) + '&resources[type]=product&resources[limit]=6&section_id=predictive-search')
            .then(function (r) { return r.text(); })
            .then(function (html) {
              var parser = new DOMParser();
              var doc = parser.parseFromString(html, 'text/html');
              var content = doc.querySelector('#shopify-section-predictive-search');
              if (content) {
                results.innerHTML = content.innerHTML;
                results.classList.add('is-visible');
              }
            })
            .catch(function () {});
        }, 300);
      });

      document.addEventListener('click', function (e) {
        if (!form.contains(e.target)) {
          results.classList.remove('is-visible');
        }
      });
    });
  }

  /* ---- Cart drawer ---- */
  var cartDrawer = null;
  var cartOverlay = null;
  var releaseCartTrap = null;

  function getCartDrawer() {
    return document.getElementById('DtyCartDrawer');
  }

  function openCart() {
    cartDrawer = getCartDrawer();
    cartOverlay = document.getElementById('DtyOverlay');
    if (!cartDrawer) {
      window.location.href = settings.routes.cartUrl;
      return;
    }
    cartDrawer.classList.add('is-open');
    if (cartOverlay) cartOverlay.classList.add('is-active');
    document.body.classList.add('drawer-open');
    releaseCartTrap = trapFocus(cartDrawer, cartDrawer.querySelector('[data-cart-close]'));

    /* Skeleton rows until the first /cart.js render lands */
    var body = cartDrawer.querySelector('[data-cart-body]');
    if (body && !body.querySelector('.dty-cart-drawer__item') && !body.dataset.rendered) {
      var skeletonRow = '<div class="dty-cart-drawer__skeleton-row">' +
        '<span class="dty-skeleton dty-cart-drawer__skeleton-img"></span>' +
        '<span class="dty-skeleton dty-cart-drawer__skeleton-line"></span>' +
        '</div>';
      body.innerHTML = skeletonRow + skeletonRow;
    }

    refreshCart();
  }

  function closeCart() {
    cartDrawer = getCartDrawer();
    cartOverlay = document.getElementById('DtyOverlay');
    if (cartDrawer) cartDrawer.classList.remove('is-open');
    var mobileNav = document.getElementById('DtyMobileNav');
    if (cartOverlay && mobileNav && !mobileNav.classList.contains('is-open')) {
      cartOverlay.classList.remove('is-active');
    } else if (cartOverlay && !mobileNav) {
      cartOverlay.classList.remove('is-active');
    }
    document.body.classList.remove('drawer-open');
    if (releaseCartTrap) { releaseCartTrap(); releaseCartTrap = null; }
  }

  function formatMoney(cents) {
    return '$' + Math.round(cents / 100).toLocaleString('es-CL') + ' CLP';
  }

  function updateShippingBar(subtotalCents) {
    var bar = document.querySelector('[data-shipping-bar]');
    if (!bar) return;

    var threshold = settings.freeShippingThreshold || 50000;
    var thresholdCents = threshold * 100;
    var text = bar.querySelector('[data-shipping-text]');
    var fill = bar.querySelector('[data-shipping-fill]');
    var remaining = thresholdCents - subtotalCents;
    var pct = Math.min(100, (subtotalCents / thresholdCents) * 100);

    if (fill) fill.style.width = pct + '%';

    if (remaining <= 0) {
      text.textContent = settings.strings.freeShippingAchieved;
      text.classList.add('is-achieved');
    } else {
      text.textContent = (settings.strings.freeShippingRemaining || 'Gasta {{ amount }} más y obtén envío gratis')
        .replace('{{ amount }}', formatMoney(remaining));
      text.classList.remove('is-achieved');
    }
  }

  function updateCartCount(count) {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.dataset.count = count;
    });
  }

  function renderCart(cart) {
    var body = document.querySelector('[data-cart-body]');
    var footer = document.querySelector('[data-cart-footer]');
    if (!body) return;

    body.dataset.rendered = '1';

    updateCartCount(cart.item_count);
    updateShippingBar(cart.total_price);

    if (cart.item_count === 0) {
      body.innerHTML = '<div class="dty-cart-drawer__empty">' +
        '<span class="material-symbols-outlined dty-cart-drawer__empty-icon">shopping_cart</span>' +
        '<p class="dty-cart-drawer__empty-text">' + (settings.strings.cartEmpty || 'Tu carrito está vacío') + '</p>' +
        '<a href="' + (settings.routes.allProductsCollectionUrl || '/collections/all') + '" class="btn btn--primary">' + (settings.strings.cartEmptyCta || settings.strings.continueShopping || 'Explorar catálogo') + '</a>' +
        '</div>';
      if (footer) footer.style.display = 'none';
      return;
    }

    if (footer) footer.style.display = 'block';

    var html = '';
    cart.items.forEach(function (item) {
      var imageMarkup = item.image
        ? '<img class="dty-cart-drawer__item-image" src="' + cartImageAtWidth(item.image, 160) + '" alt="' + item.title + '" width="80" height="80" loading="lazy">'
        : '<span class="dty-cart-drawer__item-image dty-cart-drawer__item-image--empty" aria-hidden="true"></span>';
      html += '<div class="dty-cart-drawer__item" data-line-key="' + item.key + '">' +
        imageMarkup +
        '<div class="dty-cart-drawer__item-details">' +
        '<a href="' + item.url + '" class="dty-cart-drawer__item-title">' + item.product_title + '</a>' +
        (item.variant_title && item.variant_title !== 'Default Title' ? '<p class="dty-cart-drawer__item-variant">' + item.variant_title + '</p>' : '') +
        '<div class="dty-cart-drawer__item-bottom">' +
        '<span class="dty-cart-drawer__item-price">' + formatMoney(item.final_line_price) + '</span>' +
        '<div class="dty-cart-drawer__qty">' +
        '<button type="button" class="dty-cart-drawer__qty-btn" data-qty-change="-1" data-line-key="' + item.key + '" aria-label="Reducir cantidad">−</button>' +
        '<span class="dty-cart-drawer__qty-value">' + item.quantity + '</span>' +
        '<button type="button" class="dty-cart-drawer__qty-btn" data-qty-change="1" data-line-key="' + item.key + '" aria-label="Aumentar cantidad">+</button>' +
        '</div></div>' +
        '<button type="button" class="dty-cart-drawer__remove" data-remove-line="' + item.key + '">' + (settings.strings.remove || 'Eliminar') + '</button>' +
        '</div></div>';
    });

    body.innerHTML = html;

    var subtotalEl = document.querySelector('[data-cart-subtotal]');
    if (subtotalEl) subtotalEl.textContent = formatMoney(cart.total_price);

    bindCartEvents();
  }

  function refreshCart() {
    fetch(settings.routes.cartUrl + '.js')
      .then(function (r) { return r.json(); })
      .then(renderCart)
      .catch(function () {});
  }

  function changeLineQuantity(key, quantity) {
    fetch(settings.routes.cartChangeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, quantity: quantity })
    })
      .then(function (r) { return r.json(); })
      .then(renderCart)
      .catch(function () {});
  }

  function bindCartEvents() {
    document.querySelectorAll('[data-qty-change]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.lineKey;
        var delta = parseInt(btn.dataset.qtyChange, 10);
        var item = btn.closest('[data-line-key]');
        var qtyEl = item.querySelector('.dty-cart-drawer__qty-value');
        var newQty = parseInt(qtyEl.textContent, 10) + delta;
        if (newQty < 1) newQty = 0;
        changeLineQuantity(key, newQty);
      });
    });

    document.querySelectorAll('[data-remove-line]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        changeLineQuantity(btn.dataset.removeLine, 0);
      });
    });
  }

  function initCart() {
    document.querySelectorAll('[data-cart-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (settings.cartType === 'page') {
          window.location.href = settings.routes.cartUrl;
        } else {
          openCart();
        }
      });
    });

    document.querySelectorAll('[data-cart-close]').forEach(function (btn) {
      btn.addEventListener('click', closeCart);
    });

    refreshCart();

    document.addEventListener('cart:refresh', refreshCart);
  }

  /* ---- Announcement bar rotation + dismiss ---- */
  function initAnnouncementBar() {
    var bar = document.getElementById('DtyAnnouncementBar');
    if (!bar) return;

    var storageKey = 'dty_announcement_dismissed_v1';
    if (sessionStorage.getItem(storageKey)) {
      bar.hidden = true;
      document.documentElement.style.setProperty('--announcement-height', '0px');
      return;
    }

    var items = bar.querySelectorAll('[data-announcement-item]');
    var closeBtn = bar.querySelector('[data-announcement-close]');
    var speedMs = parseInt(bar.dataset.speed || '4000', 10);
    var current = 0;
    var timer;

    function showNext() {
      if (items.length <= 1) return;
      items[current].classList.remove('is-active');
      items[current].classList.add('is-leaving');
      var leaving = current;
      setTimeout(function () { items[leaving].classList.remove('is-leaving'); }, 450);
      current = (current + 1) % items.length;
      items[current].classList.add('is-active');
    }

    if (items.length > 1) {
      timer = setInterval(showNext, speedMs);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        clearInterval(timer);
        bar.hidden = true;
        sessionStorage.setItem(storageKey, '1');
        document.documentElement.style.setProperty('--announcement-height', '0px');
      });
    }
  }

  function protectIconsFromTranslate() {
    document.querySelectorAll('.material-symbols-outlined').forEach(function (el) {
      el.setAttribute('translate', 'no');
      el.classList.add('notranslate');
    });
  }

  /* ---- Floating back-to-top ---- */
  function initFloatingBackToTop() {
    var btn = document.getElementById('DtyBackToTop');
    if (!btn) return;

    window.addEventListener('scroll', function () {
      if (window.scrollY > 500) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }, { passive: true });

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---- Scroll-based header enhancement ----
     .is-scrolled drives the desktop condense state (smaller logo/padding);
     .is-hidden hides the bar on downward scroll on mobile (CSS gates it to
     <1024px) and reveals it again on any upward scroll. */
  function initHeaderScroll() {
    var header = document.querySelector('.dty-header');
    if (!header) return;

    var lastY = window.scrollY;
    var reduced = window.dtyUtils.prefersReducedMotion();

    window.addEventListener('scroll', function () {
      var y = window.scrollY;

      header.classList.toggle('is-scrolled', y > 8);

      if (!reduced && !document.body.classList.contains('drawer-open')) {
        if (y > lastY && y > 160) {
          header.classList.add('is-hidden');
        } else if (y < lastY) {
          header.classList.remove('is-hidden');
        }
      } else {
        header.classList.remove('is-hidden');
      }
      lastY = y;
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    protectIconsFromTranslate();
    initAnnouncementBar();
    initMegaMenu();
    initMobileNav();
    initMobileSearch();
    initLocalization();
    initPredictiveSearch();
    initCart();
    initFloatingBackToTop();
    initHeaderScroll();
  });

  window.dtyCart = { open: openCart, close: closeCart, refresh: refreshCart };
})();
