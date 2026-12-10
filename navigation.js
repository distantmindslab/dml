'use strict';

(() => {
  const wrapper = document.querySelector('.general-menu-wrapper');
  const toggle = wrapper?.querySelector('.general-menu-toggle');
  const menu = wrapper?.querySelector('#general-menu');
  if (!wrapper || !toggle || !menu) return;

  function setMenuOpen(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close general menu' : 'Open general menu');
  }

  toggle.addEventListener('click', () => setMenuOpen(menu.hidden));
  toggle.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setMenuOpen(true);
    menu.querySelector('a[href]')?.focus();
  });

  document.addEventListener('pointerdown', event => {
    if (!wrapper.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.hidden) return;
    event.preventDefault();
    setMenuOpen(false);
    toggle.focus();
  });
  wrapper.addEventListener('focusout', event => {
    if (!wrapper.contains(event.relatedTarget)) setMenuOpen(false);
  });
  menu.querySelectorAll('a[href]').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  setMenuOpen(false);
})();
