(function () {
  'use strict';

  function initProductPage() {
    var settings = window.dtySettings || {};
    var section = document.querySelector('[data-product-section]');
    if (!section) return;

    var productJson = section.querySelector('[data-product-json]');
    if (!productJson) return;

    var product = JSON.parse(productJson.textContent);
    var form = section.querySelector('[data-product-form]');
    var mainImage = section.querySelector('[data-gallery-main]');
    var priceEl = section.querySelector('[data-product-price]');
    var stickyBar = document.querySelector('[data-product-sticky]');
    var stickyPrice = document.querySelector('[data-sticky-price]');
    var stickyBtn = document.querySelector('[data-sticky-atc]');

    function getSelectedOptions() {
      var options = [];
      section.querySelectorAll('[data-option-input]:checked').forEach(function (input) {
        options.push(input.value);
      });
      return options;
    }

    function findVariant() {
      var selected = getSelectedOptions();
      return product.variants.find(function (v) {
        return v.options.every(function (opt, i) { return opt === selected[i]; });
      });
    }

    /* Shopify CDN image resize — shared implementation in dty-utils.js
       (loaded before this file; see theme.liquid script order). */
    function shopifyImageAtWidth(url, width) {
      return window.dtyUtils.imageAtWidth(url, width);
    }

    function buildSrcset(url) {
      return [400, 800, 1200].map(function (w) {
        return shopifyImageAtWidth(url, w) + ' ' + w + 'w';
      }).join(', ');
    }

    function setGalleryMainImage(url, alt) {
      if (!mainImage || !url) return;
      var src = shopifyImageAtWidth(url, 800);
      if (mainImage.getAttribute('src') === src) {
        if (alt != null) mainImage.alt = alt;
        return;
      }

      var swap = function () {
        mainImage.src = src;
        mainImage.srcset = buildSrcset(url);
        if (alt != null) mainImage.alt = alt;
      };

      if (window.dtyUtils.prefersReducedMotion()) {
        swap();
        return;
      }

      /* Crossfade: fade out, swap the source, fade back in once loaded. */
      var fadeIn = function () {
        mainImage.classList.remove('is-fading');
        mainImage.removeEventListener('load', fadeIn);
      };
      mainImage.classList.add('is-fading');
      setTimeout(function () {
        mainImage.addEventListener('load', fadeIn);
        swap();
        setTimeout(fadeIn, 450); /* safety net if load never fires (cached) */
      }, 160);
    }

    function activateGalleryThumb(mediaId) {
      var matched = false;
      section.querySelectorAll('[data-gallery-thumb]').forEach(function (btn) {
        var isMatch = String(btn.dataset.mediaId) === String(mediaId);
        btn.classList.toggle('is-active', isMatch);
        if (isMatch) matched = true;
      });
      return matched;
    }

    function updateVariant(variant) {
      if (!variant) return;

      var idInput = form.querySelector('[name="id"]');
      if (idInput) idInput.value = variant.id;

      if (priceEl) {
        var html = '';
        var onSale = variant.compare_at_price > variant.price;
        if (onSale) {
          html = '<span class="dty-price__current dty-price__current--sale">' + formatMoney(variant.price) + '</span>';
          html += '<s class="dty-price__compare">' + formatMoney(variant.compare_at_price) + '</s>';
          html += '<span class="dty-price__savings">Ahorrar ' + formatMoney(variant.compare_at_price - variant.price) + '</span>';
        } else {
          html = '<span class="dty-price__current">' + formatMoney(variant.price) + '</span>';
        }
        priceEl.innerHTML = html;
      }

      if (stickyPrice) stickyPrice.textContent = formatMoney(variant.price);

      var submit = form.querySelector('[data-product-submit]');
      if (submit) {
        submit.disabled = !variant.available;
        var submitLabel = submit.querySelector('.dty-product-form__submit-text');
        var newLabel = variant.available ? submit.dataset.availableText : submit.dataset.soldOutText;
        if (submitLabel) submitLabel.textContent = newLabel;
        else submit.textContent = newLabel;
      }
      if (stickyBtn) {
        stickyBtn.disabled = !variant.available;
        var stickyLabel = stickyBtn.querySelector('.material-symbols-outlined');
        var stickyText = variant.available ? stickyBtn.dataset.availableText : stickyBtn.dataset.soldOutText;
        if (stickyLabel) {
          stickyBtn.childNodes.forEach(function (n) {
            if (n.nodeType === 3) n.textContent = ' ' + stickyText;
          });
        } else {
          stickyBtn.textContent = stickyText;
        }
      }

      var threshold = (window.dtySettings.freeShippingThreshold || 50000) * 100;

      var shippingInfo = section.querySelector('[data-product-shipping-info]');
      if (shippingInfo) {
        var badge = shippingInfo.querySelector('.dty-product-shipping-info__badge');
        if (badge) {
          if (variant.price >= threshold) {
            badge.classList.add('dty-product-shipping-info__badge--free');
            badge.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">local_shipping</span>Envío gratis incluido';
          } else {
            badge.classList.remove('dty-product-shipping-info__badge--free');
            badge.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">local_shipping</span>Envío gratis sobre ' + formatMoney(threshold);
          }
        }
      }

      var stickyShipping = document.querySelector('[data-sticky-shipping]');
      if (stickyShipping) stickyShipping.hidden = variant.price < threshold;

      updateStockStatus(variant);

      var sku = section.querySelector('[data-product-sku]');
      if (sku) sku.textContent = variant.sku ? 'SKU: ' + variant.sku : '';

      var stockText = variant.available
        ? (settings.strings && settings.strings.warehouseInStock || 'En stock')
        : (settings.strings && settings.strings.soldOut || 'Agotado');
      var importText = variant.available
        ? (settings.strings && settings.strings.warehouseAvailable || 'Disponible')
        : (settings.strings && settings.strings.soldOut || 'Agotado');
      section.querySelectorAll('[data-warehouse-stock]').forEach(function (el) {
        el.textContent = stockText;
      });
      section.querySelectorAll('[data-warehouse-import]').forEach(function (el) {
        el.textContent = importText;
      });

      if (variant.featured_media && mainImage) {
        var media = product.media.find(function (m) { return m.id === variant.featured_media.id; });
        if (media && media.preview_image) {
          setGalleryMainImage(media.preview_image.src, media.alt || product.title);
          activateGalleryThumb(media.id);
        }
      }
    }

    function formatMoney(cents) {
      return '$' + Math.round(cents / 100).toLocaleString('es-CL') + ' CLP';
    }

    /* Honest availability: real inventory only. Shows "Quedan X unidades"
       when the variant tracks stock and sits at/below the low-stock
       threshold; otherwise a plain in-stock line. Nothing is fabricated. */
    function updateStockStatus(variant) {
      var urgency = section.querySelector('[data-urgency]');
      if (!urgency) return;
      var statusEl = urgency.querySelector('[data-stock-status]');
      if (!statusEl) return;
      if (!variant || !variant.available) {
        statusEl.hidden = true;
        return;
      }
      statusEl.hidden = false;
      var lowStock = parseInt(urgency.dataset.lowStock, 10) || 5;
      var qty = variant.inventory_quantity;
      var tracked = variant.inventory_management && variant.inventory_policy !== 'continue';
      var isLow = !!(tracked && typeof qty === 'number' && qty > 0 && qty <= lowStock);
      var dotEl = urgency.querySelector('[data-stock-dot]');
      var textEl = urgency.querySelector('[data-stock-text]');
      if (dotEl) dotEl.classList.toggle('dty-urgency__dot--low', isLow);
      if (textEl) {
        textEl.textContent = isLow
          ? 'Quedan ' + qty + (qty === 1 ? ' unidad' : ' unidades') + ' disponibles'
          : 'En stock — listo para despacho';
      }
    }

    /* Real dispatch cutoff, computed in the store's timezone. Weekends and
       after-cutoff hours roll over to the next business day. */
    function initShippingCutoff() {
      var urgency = section.querySelector('[data-urgency]');
      if (!urgency || !urgency.dataset.cutoffHour) return;
      var wrap = urgency.querySelector('[data-shipping-cutoff]');
      var textEl = urgency.querySelector('[data-shipping-cutoff-text]');
      if (!wrap || !textEl) return;
      var cutoff = parseInt(urgency.dataset.cutoffHour, 10) || 14;

      function render() {
        try {
          var parts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Santiago',
            hour12: false,
            hour: 'numeric',
            weekday: 'short'
          }).formatToParts(new Date());
          var get = function (type) {
            var part = parts.find(function (p) { return p.type === type; });
            return part ? part.value : '';
          };
          var hour = parseInt(get('hour'), 10) % 24;
          var weekday = get('weekday');
          var isWeekend = weekday === 'Sat' || weekday === 'Sun';
          textEl.textContent = (!isWeekend && hour < cutoff)
            ? 'Pídelo antes de las ' + cutoff + ':00 y se despacha hoy'
            : 'Pídelo ahora y se despacha el próximo día hábil';
          wrap.hidden = false;
        } catch (e) {
          /* Intl timezone unsupported — leave the line hidden. */
        }
      }

      render();
      setInterval(render, 60000);
    }

    section.querySelectorAll('[data-option-input]').forEach(function (input) {
      input.addEventListener('change', function () {
        updateVariant(findVariant());
      });
    });

    section.querySelectorAll('[data-gallery-thumb]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateGalleryThumb(btn.dataset.mediaId);
        var src = btn.dataset.fullSrc;
        if (src) setGalleryMainImage(src);
      });
    });

    var galleryMain = section.querySelector('.dty-product-gallery__main');
    var thumbBtns = Array.from(section.querySelectorAll('[data-gallery-thumb]'));

    function getActiveIndex() {
      var active = section.querySelector('[data-gallery-thumb].is-active');
      return thumbBtns.indexOf(active);
    }

    function navigateTo(index) {
      var wrapped = (index + thumbBtns.length) % thumbBtns.length;
      if (thumbBtns[wrapped]) thumbBtns[wrapped].click();
    }

    /* Click main image -> open zoom lightbox */
    if (mainImage) {
      var hasMultiple = thumbBtns.length > 1;
      var lightbox = document.createElement('div');
      lightbox.className = 'dty-lightbox';
      lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.innerHTML =
        '<button type="button" class="dty-lightbox__close" aria-label="' + (settings.strings && settings.strings.close || 'Cerrar') + '">&times;</button>' +
        (hasMultiple ? '<button type="button" class="dty-lightbox__nav dty-lightbox__nav--prev" aria-label="' + (settings.strings && settings.strings.previous || 'Anterior') + '">&#8249;</button>' : '') +
        '<img class="dty-lightbox__img" alt="">' +
        (hasMultiple ? '<button type="button" class="dty-lightbox__nav dty-lightbox__nav--next" aria-label="' + (settings.strings && settings.strings.next || 'Siguiente') + '">&#8250;</button>' : '');
      document.body.appendChild(lightbox);

      var lightboxImg = lightbox.querySelector('.dty-lightbox__img');
      var lastFocused = null;

      function syncLightboxImage() {
        var base;
        if (thumbBtns.length) {
          var activeThumb = thumbBtns[getActiveIndex()] || thumbBtns[0];
          base = activeThumb.dataset.fullSrc;
        } else {
          base = mainImage.getAttribute('src');
        }
        lightboxImg.src = shopifyImageAtWidth(base, 1600);
        lightboxImg.alt = mainImage.alt || '';
      }

      function openLightbox() {
        lastFocused = document.activeElement;
        syncLightboxImage();
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('dty-lightbox-open');
        var closeBtn = lightbox.querySelector('.dty-lightbox__close');
        if (closeBtn) closeBtn.focus();
      }

      function closeLightbox() {
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('dty-lightbox-open');
        if (lastFocused && lastFocused.focus) lastFocused.focus();
      }

      mainImage.addEventListener('click', openLightbox);

      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox || e.target.classList.contains('dty-lightbox__close')) {
          closeLightbox();
        }
      });

      var lbPrev = lightbox.querySelector('.dty-lightbox__nav--prev');
      var lbNext = lightbox.querySelector('.dty-lightbox__nav--next');
      if (lbPrev) lbPrev.addEventListener('click', function () { navigateTo(getActiveIndex() - 1); syncLightboxImage(); });
      if (lbNext) lbNext.addEventListener('click', function () { navigateTo(getActiveIndex() + 1); syncLightboxImage(); });

      document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft' && lbPrev) { navigateTo(getActiveIndex() - 1); syncLightboxImage(); }
        else if (e.key === 'ArrowRight' && lbNext) { navigateTo(getActiveIndex() + 1); syncLightboxImage(); }
      });
    }

    /* Arrow buttons */
    var prevBtn = section.querySelector('[data-gallery-prev]');
    var nextBtn = section.querySelector('[data-gallery-next]');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () { navigateTo(getActiveIndex() - 1); });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () { navigateTo(getActiveIndex() + 1); });
    }

    /* Mobile swipe on gallery */
    if (galleryMain && thumbBtns.length > 1) {
      var touchStartX = 0;
      galleryMain.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      galleryMain.addEventListener('touchend', function (e) {
        var delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) < 40) return;
        navigateTo(delta < 0 ? getActiveIndex() + 1 : getActiveIndex() - 1);
      }, { passive: true });
    }

    var tabBtns = Array.from(section.querySelectorAll('[data-tab-btn]'));

    function activateTab(btn, focus) {
      var tab = btn.dataset.tabBtn;
      tabBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.tabIndex = active ? 0 : -1;
      });
      section.querySelectorAll('[data-tab-panel]').forEach(function (p) {
        p.classList.toggle('is-active', p.dataset.tabPanel === tab);
      });
      if (focus) btn.focus();
    }

    tabBtns.forEach(function (btn, i) {
      btn.addEventListener('click', function () { activateTab(btn, false); });
      btn.addEventListener('keydown', function (e) {
        var next;
        if (e.key === 'ArrowRight') next = tabBtns[(i + 1) % tabBtns.length];
        else if (e.key === 'ArrowLeft') next = tabBtns[(i - 1 + tabBtns.length) % tabBtns.length];
        else if (e.key === 'Home') next = tabBtns[0];
        else if (e.key === 'End') next = tabBtns[tabBtns.length - 1];
        if (next) {
          e.preventDefault();
          activateTab(next, true);
        }
      });
    });

    if (!form) {
      updateVariant(findVariant());
      return;
    }

    var qtyInput = form.querySelector('[data-qty-input]');
    form.querySelectorAll('[data-qty-change]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var delta = parseInt(btn.dataset.qtyChange, 10);
        var val = parseInt(qtyInput.value, 10) + delta;
        if (val < 1) val = 1;
        qtyInput.value = val;
      });
    });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var idInput = form.querySelector('[name="id"]');
        var qtyInput = form.querySelector('[name="quantity"]');
        var submit = form.querySelector('[data-product-submit]');
        var submitLabel = submit ? submit.querySelector('.dty-product-form__submit-text') : null;
        var originalText = submitLabel ? submitLabel.textContent.trim() : (submit ? submit.textContent : '');

        if (submit) {
          submit.disabled = true;
          var loadingText = settings.strings && settings.strings.loading || '...';
          if (submitLabel) submitLabel.textContent = loadingText;
          else submit.textContent = loadingText;
        }

        fetch(window.dtySettings.routes.cartAddUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: [{
              id: idInput ? idInput.value : '',
              quantity: qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1
            }]
          })
        })
          .then(function (r) { return r.json(); })
          .then(function (data) {
            if (data.status && data.status >= 400) {
              throw new Error(data.description || 'Add to cart failed');
            }
            if (typeof fbq === 'function') {
              var currentVar = findVariant();
              fbq('track', 'AddToCart', {
                content_ids: [idInput ? idInput.value : ''],
                content_type: 'product',
                value: currentVar ? currentVar.price / 100 : 0,
                currency: window.Shopify && window.Shopify.currency && window.Shopify.currency.active || 'CLP'
              });
            }
            /* Success micro-feedback: brief checkmark before the label restores */
            if (submit) {
              submit.classList.add('is-added');
              if (submitLabel) submitLabel.textContent = '✓ Agregado';
              else submit.textContent = '✓ Agregado';
            }
            if (window.dtyCart) {
              window.dtyCart.refresh();
              if (window.dtySettings.cartType === 'drawer') window.dtyCart.open();
            }
          })
          .catch(function () {
            form.submit();
          })
          .finally(function () {
            setTimeout(function () {
              if (submit) {
                submit.disabled = false;
                submit.classList.remove('is-added');
                if (submitLabel) submitLabel.textContent = originalText;
                else submit.textContent = originalText;
              }
            }, 1200);
          });
      });
    }

    if (stickyBtn && form) {
      stickyBtn.addEventListener('click', function () {
        var submit = form.querySelector('[data-product-submit]');
        if (!submit || submit.disabled) return;
        if (typeof form.requestSubmit === 'function') {
          form.requestSubmit(submit);
        } else {
          submit.click();
        }
      });
    }

    if (stickyBar) {
      var submitBtn = form ? form.querySelector('[data-product-submit]') : null;
      var observeTarget = submitBtn || section.querySelector('.dty-product-info');
      if (observeTarget) {
        var observer = new IntersectionObserver(function (entries) {
          stickyBar.classList.toggle('is-visible', !entries[0].isIntersecting);
        }, { threshold: 0 });
        observer.observe(observeTarget);
      }
    }

    initShippingCutoff();
    updateVariant(findVariant());
  }

  function loadRecommendations() {
    var container = document.querySelector('[data-product-recommendations]');
    if (!container) return;
    if (container.querySelector('.dty-product-recommendations__grid')) return;

    var productId = container.dataset.productId;
    var sectionId = container.dataset.sectionId;
    if (!productId || !sectionId) return;

    fetch('/recommendations/products?product_id=' + productId + '&limit=4&section_id=' + sectionId)
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var section = doc.querySelector('[data-product-recommendations]');
        if (section && section.innerHTML.trim()) {
          container.innerHTML = section.innerHTML;
        }
      })
      .catch(function () {});
  }

  document.addEventListener('DOMContentLoaded', function () {
    initProductPage();
    loadRecommendations();
  });
})();
