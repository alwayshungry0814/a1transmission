(function () {
  document.addEventListener('DOMContentLoaded', function () {
    // Set footer year
    var yearEl = document.getElementById('year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }

    var header = document.getElementById('header');
    var isAlwaysFixed = !!(header && header.getAttribute('data-fixed') === 'true');
    var backToTop = document.querySelector('.back-to-top');
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('#header .nav-link[href^="#"]');

    if (isAlwaysFixed && header) {
      header.classList.add('header-fixed');
    }

    function onScroll() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (scrollY > 80) {
        if (header) header.classList.add('header-fixed');
        if (backToTop) backToTop.classList.add('is-visible');
      } else {
        if (header && !isAlwaysFixed) header.classList.remove('header-fixed');
        if (backToTop) backToTop.classList.remove('is-visible');
      }

      if (sections.length && navLinks.length) {
        var scrollPos = scrollY + 120;
        var activeId = '';
        sections.forEach(function (sec) {
          if (scrollPos >= sec.offsetTop) {
            activeId = sec.getAttribute('id');
          }
        });
        if (activeId) {
          navLinks.forEach(function (link) {
            if (link.getAttribute('href') === '#' + activeId) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
      backToTop.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Collapsible mobile dropdowns (and keyboard-accessible toggle)
    var dropdownItems = document.querySelectorAll('#header .nav-item.dropdown');

    function setDropdownState(item, open) {
      if (!item) return;
      item.classList.toggle('is-open', open);
      var menu = item.querySelector('.dropdown-menu');
      if (menu) menu.classList.toggle('is-open', open);
      var toggles = item.querySelectorAll('.nav-caret, .dropdown-toggle-mobile');
      toggles.forEach(function (btn) {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    function closeAllDropdowns(exceptItem) {
      dropdownItems.forEach(function (item) {
        if (item !== exceptItem) {
          setDropdownState(item, false);
        }
      });
    }

    dropdownItems.forEach(function (item) {
      setDropdownState(item, false);
      var toggles = item.querySelectorAll('.nav-caret, .dropdown-toggle-mobile');
      toggles.forEach(function (toggle) {
        toggle.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var nextOpen = !item.classList.contains('is-open');
          closeAllDropdowns(item);
          setDropdownState(item, nextOpen);
        });
      });

      var nonLinkLabel = item.querySelector(':scope > span.nav-link');
      if (nonLinkLabel) {
        nonLinkLabel.addEventListener('click', function (e) {
          e.preventDefault();
          var nextOpen = !item.classList.contains('is-open');
          closeAllDropdowns(item);
          setDropdownState(item, nextOpen);
        });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllDropdowns(null);
      }
    });

    // Smooth scroll on same-page hash links + close mobile navbar
    document.querySelectorAll('a[href*="#"]:not([href="#"])').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var samePath =
          location.pathname.replace(/^\//, '') === anchor.pathname.replace(/^\//, '') &&
          location.hostname === anchor.hostname;
        if (!samePath || !anchor.hash) return;

        var target = document.querySelector(anchor.hash);
        if (!target) return;

        e.preventDefault();
        var headerHeight = header ? header.offsetHeight : 70;
        var top = target.getBoundingClientRect().top + (window.pageYOffset || 0) - headerHeight;
        window.scrollTo({ top: top, behavior: 'smooth' });

        closeAllDropdowns(null);

        var navCollapse = document.getElementById('navbarNav');
        if (navCollapse && navCollapse.classList.contains('show') && window.bootstrap) {
          var bsCollapse = window.bootstrap.Collapse.getInstance(navCollapse);
          if (bsCollapse) bsCollapse.hide();
        }
      });
    });

    // Inline Netlify Form submission feedback for any form[data-netlify="true"]
    var netlifyForms = document.querySelectorAll('form[data-netlify="true"]');
    netlifyForms.forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var submitBtn = form.querySelector('button[type="submit"]');
        var statusEl = form.querySelector('.quote-form-status') || document.getElementById('quote-form-status');
        var originalBtnText = submitBtn ? (submitBtn.getAttribute('data-original-text') || submitBtn.textContent) : '';

        if (submitBtn) {
          submitBtn.setAttribute('data-original-text', originalBtnText);
          submitBtn.disabled = true;
          submitBtn.textContent = form.getAttribute('data-sending-text') || 'Sending...';
        }

        var formData = new FormData(form);
        var body = new URLSearchParams();
        formData.forEach(function (val, key) {
          body.append(key, val);
        });

        var formName = form.getAttribute('name') || 'diagnosis-request';
        var successMsg =
          form.getAttribute('data-success-msg') ||
          'Request received! We will get back to you soon. For faster service, call or text (818) 882-5135.';
        var errorMsg =
          form.getAttribute('data-error-msg') ||
          'Could not send the form right now. Please call or text (818) 882-5135 directly.';

        fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString()
        })
          .then(function (res) {
            if (!res.ok) throw new Error('Network error');
            form.reset();
            if (statusEl) {
              statusEl.className = 'quote-form-status quote-form-success';
              statusEl.textContent = successMsg;
            }
            window.dataLayer = window.dataLayer || [];
            var params = {
              form_name: formName,
              page_location: window.location.href
            };
            if (typeof window.gtag === 'function') {
              window.gtag('event', 'quote_form_submit', params);
            } else {
              window.dataLayer.push(['event', 'quote_form_submit', params]);
            }
          })
          .catch(function () {
            if (statusEl) {
              statusEl.className = 'quote-form-status quote-form-error';
              statusEl.textContent = errorMsg;
            }
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = originalBtnText || 'Request Free Diagnosis';
            }
          });
      });
    });
  });
})();
