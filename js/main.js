(() => {
  'use strict';

  const announcer = document.getElementById('live-announcer');

  function announce(message) {
    if (!announcer) return;
    announcer.textContent = '';
    window.setTimeout(() => {
      announcer.textContent = message;
    }, 30);
  }

  /* ------------------------------------------------------------------------
     1. Halo luminoso sutil que sigue al puntero (solo en dispositivos con mouse)
     ------------------------------------------------------------------------ */
  const spotlight = document.querySelector('.spotlight');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (spotlight && !prefersReducedMotion && hasFinePointer) {
    window.addEventListener(
      'pointermove',
      (event) => {
        spotlight.style.setProperty('--mouse-x', `${event.clientX}px`);
        spotlight.style.setProperty('--mouse-y', `${event.clientY}px`);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     2. Scroll-spy para la navegación vertical lateral
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.side-nav__link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (navLinks.length > 0 && observedSections.length > 0 && 'IntersectionObserver' in window) {
    const setActiveLink = (sectionId) => {
      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute('href') === `#${sectionId}`;
        link.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveLink(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      }
    );

    observedSections.forEach((section) => observer.observe(section));

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('href')?.slice(1);
        if (id) setActiveLink(id);
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Filtros de la sección "Muestras"
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const sampleCards = Array.from(document.querySelectorAll('.sample-card'));

  if (filterButtons.length > 0 && sampleCards.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const selectedFilter = button.dataset.filter || 'all';

        filterButtons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle('is-active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });

        let visibleCount = 0;
        sampleCards.forEach((card) => {
          const matches = selectedFilter === 'all' || card.dataset.category === selectedFilter;
          card.hidden = !matches;
          if (matches) visibleCount += 1;
        });

        const label = button.textContent.trim();
        announce(`Mostrando ${visibleCount} ${visibleCount === 1 ? 'muestra' : 'muestras'} para ${label}.`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Desplegables de matrices de ejemplo (QA y Excel)
     ------------------------------------------------------------------------ */
  const matrixToggles = [
    {
      toggleId: 'qa-table-toggle',
      panelId: 'qa-example-panel',
      closedLabel: 'Ver estructura de ejemplo ↓',
      openLabel: 'Ocultar estructura de ejemplo ↑',
    },
    {
      toggleId: 'excel-table-toggle',
      panelId: 'excel-example-panel',
      closedLabel: 'Ver ejemplo de conciliación ↓',
      openLabel: 'Ocultar ejemplo de conciliación ↑',
    },
  ];

  matrixToggles.forEach(({ toggleId, panelId, closedLabel, openLabel }) => {
    const toggleBtn = document.getElementById(toggleId);
    const panel = document.getElementById(panelId);
    if (!toggleBtn || !panel) return;

    toggleBtn.addEventListener('click', () => {
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      toggleBtn.setAttribute('aria-expanded', String(willOpen));
      toggleBtn.textContent = willOpen ? openLabel : closedLabel;
    });
  });

  /* ------------------------------------------------------------------------
     5. Modal nativo (<dialog>) para galería de sitios web
     ------------------------------------------------------------------------ */
  const openGalleryBtn = document.getElementById('open-web-gallery');
  const galleryDialog = document.getElementById('web-gallery-dialog');

  if (openGalleryBtn && galleryDialog) {
    openGalleryBtn.addEventListener('click', () => {
      if (typeof galleryDialog.showModal === 'function') {
        galleryDialog.showModal();
      } else {
        galleryDialog.setAttribute('open', '');
      }
    });

    // Fallback de light-dismiss para navegadores sin soporte de closedby="any"
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (event, dialog) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      let pressedOutside = false;
      galleryDialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutside(event, galleryDialog);
      });
      galleryDialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutside(event, galleryDialog)) {
          galleryDialog.close();
        }
      });
    }
  }
})();
