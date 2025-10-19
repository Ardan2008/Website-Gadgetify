document.addEventListener('DOMContentLoaded', () => {
  // ---------------- NAV SHADOW ON SCROLL ----------------
  const navBar = document.querySelector('nav');
  if (navBar) {
    const setNavState = (forceTransparent = false) => {
      if (window.scrollY > 0 && !forceTransparent) {
        navBar.style.boxShadow = '0 5px 20px rgba(190,190,190,0.15)';
        navBar.style.backgroundColor = 'white';
      } else {
        navBar.style.boxShadow = 'none';
        navBar.style.backgroundColor = 'transparent';
      }
    };
    setNavState();
    window.addEventListener('scroll', () => setNavState());
  }

  // ---------------- MENU TOGGLE (mobile) ----------------
  const menuBar = document.getElementById('menu-bar');
  const menuPage = document.getElementById('menu-page');
  const html = document.documentElement;
  const body = document.body;

  function openMenu() {
    if (!menuPage || !menuBar) return;
    menuPage.classList.add('active');
    menuBar.classList.add('active');
    menuPage.setAttribute('aria-hidden', 'false');
    menuBar.setAttribute('aria-expanded', 'true');
    menuBar.setAttribute('aria-label', 'Close menu');
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    const first = menuPage.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
    if (first) first.focus();
  }

  function closeMenu() {
    if (!menuPage || !menuBar) return;
    menuPage.classList.remove('active');
    menuBar.classList.remove('active');
    menuPage.setAttribute('aria-hidden', 'true');
    menuBar.setAttribute('aria-expanded', 'false');
    menuBar.setAttribute('aria-label', 'Open menu');
    html.style.overflow = '';
    body.style.overflow = '';
    menuBar.focus();
  }

  if (menuBar) {
    // ensure button semantics
    if (menuBar.tagName.toLowerCase() !== 'button') {
      menuBar.setAttribute('role', 'button');
      menuBar.tabIndex = 0;
    }
    menuBar.setAttribute('aria-controls', 'menu-page');
    menuBar.setAttribute('aria-expanded', 'false');

    // CLICK & TOGGLE
    menuBar.addEventListener('click', (e) => {
      e.preventDefault();
      if (menuPage.classList.contains('active')) closeMenu();
      else openMenu();
    });

    // keyboard toggle (Enter / Space)
    menuBar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        menuBar.click();
      }
    });
  }

  // close menu on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (menuPage && menuPage.classList.contains('active')) closeMenu();
    }
  });

  // close when clicking outside menu content (on overlay)
  if (menuPage) {
    menuPage.addEventListener('click', (ev) => {
      if (ev.target === menuPage) closeMenu();
    });
  }

  // ---------------- BADGE ACCESS HELPERS ----------------
  function getBadge(selector) {
    const el = document.querySelector(selector);
    if (!el) return document.querySelector('.badge') || null;
    return el;
  }

  // ---------------- WISHLIST (heart) ----------------
  const heartButtons = document.querySelectorAll('.heart-button');
  const wishlistBadge = getBadge('.wishlist-link .badge');
  if (heartButtons.length) {
    heartButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        btn.classList.toggle('active');
        if (wishlistBadge) {
          wishlistBadge.textContent = document.querySelectorAll('.heart-button.active').length;
          wishlistBadge.setAttribute('aria-live', 'polite');
        }
      });
    });
  }

  // ---------------- CART (add/remove) ----------------
  const cartButtons = document.querySelectorAll('.product-card .blue-button');
  const cartBadge = getBadge('.cart-link .badge');
  if (cartButtons.length) {
    cartButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        btn.classList.toggle('active');
        const current = btn.textContent.trim();
        if (/add to cart/i.test(current)) btn.textContent = 'Remove';
        else if (/remove/i.test(current)) btn.textContent = 'Add to Cart';
        else btn.textContent = btn.classList.contains('active') ? 'Remove' : 'Add to Cart';
        if (cartBadge) {
          cartBadge.textContent = document.querySelectorAll('.product-card .blue-button.active').length;
          cartBadge.setAttribute('aria-live', 'polite');
        }
      });
    });
  }

  // ---------------- CAROUSEL / SLIDESHOW BEHAVIOR ----------------
  document.querySelectorAll('.product-section').forEach((section) => {
    const carousel = section.querySelector('.product-cards-container ul');
    const nextButton = section.querySelector('.next-button');
    const prevButton = section.querySelector('.prev-button');
    if (!carousel) return;

    function computeStep() {
      const card = carousel.querySelector('.product-card');
      const styles = getComputedStyle(carousel);
      const gap = parseFloat(styles.gap) || parseFloat(styles.columnGap) || 16;
      const cardWidth = card ? card.getBoundingClientRect().width : 260;
      return Math.round(cardWidth + gap);
    }

    let scrolling = false, direction = 0, scrollSpeed = 18;

    function scrollStep() {
      if (!scrolling) return;
      carousel.scrollLeft += direction * scrollSpeed;
      requestAnimationFrame(scrollStep);
    }

    function startScrolling(dir) { direction = dir; if (!scrolling) { scrolling = true; requestAnimationFrame(scrollStep); } }
    function stopScrolling() { scrolling = false; }

    if (nextButton) {
      nextButton.addEventListener('pointerdown', e => { e.preventDefault(); startScrolling(1); });
      nextButton.addEventListener('pointerup', stopScrolling);
      nextButton.addEventListener('pointerleave', stopScrolling);
      nextButton.addEventListener('pointercancel', stopScrolling);
      nextButton.addEventListener('click', e => { e.preventDefault(); carousel.scrollBy({ left: computeStep(), behavior: 'smooth' }); });
    }

    if (prevButton) {
      prevButton.addEventListener('pointerdown', e => { e.preventDefault(); startScrolling(-1); });
      prevButton.addEventListener('pointerup', stopScrolling);
      prevButton.addEventListener('pointerleave', stopScrolling);
      prevButton.addEventListener('pointercancel', stopScrolling);
      prevButton.addEventListener('click', e => { e.preventDefault(); carousel.scrollBy({ left: -computeStep(), behavior: 'smooth' }); });
    }

    carousel.setAttribute('tabindex', '0');
    carousel.addEventListener('keydown', (e) => {
      const step = computeStep();
      if (e.key === 'ArrowRight') carousel.scrollBy({ left: step, behavior: 'smooth' });
      else if (e.key === 'ArrowLeft') carousel.scrollBy({ left: -step, behavior: 'smooth' });
    });
  });

  // ---------------- HANDLE RESIZE: ensure menu state consistent ----------------
  window.addEventListener('resize', () => {
    const mb = document.getElementById('menu-bar');
    const mp = document.getElementById('menu-page');
    if (mb) {
      const style = window.getComputedStyle(mb);
      if (style.display === 'none' && mp && mp.classList.contains('active')) {
        mp.classList.remove('active');
        mp.setAttribute('aria-hidden', 'true');
        mb.setAttribute('aria-expanded', 'false');
        html.style.overflow = '';
        body.style.overflow = '';
      }
    }
  }, { passive: true });

});
