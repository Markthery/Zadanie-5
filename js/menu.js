// Управление выезжающим меню
const menu = document.getElementById('brand-menu');
const openButton = document.getElementById('menu-open');
const closeButton = document.getElementById('menu-close');

if (menu && openButton && closeButton) {
  openButton.addEventListener('click', () => {
    menu.showModal();
    document.body.classList.add('aera-menu-open');
    openButton.setAttribute('aria-expanded', 'true');
    closeButton.focus();
  });

  closeButton.addEventListener('click', () => menu.close());

  menu.addEventListener('click', event => {
    if (event.target === menu) {
      const rect = menu.getBoundingClientRect();
      if (event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom) {
        menu.close();
      }
    }
  });

  menu.addEventListener('close', () => {
    document.body.classList.remove('aera-menu-open');
    openButton.setAttribute('aria-expanded', 'false');
  });

  menu.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      menu.close();
      document.body.classList.remove('aera-menu-open');
    });
  });
}
