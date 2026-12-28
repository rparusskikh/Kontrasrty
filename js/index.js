import HeaderFixed from './header.js';
import BurgerMenu from './burger.js';
import Modal from './modal.js';
import MediaGallery from './media-gallery.js';
import HeroSlider from './hero-slider.js';

try {
  const headerFixed = new HeaderFixed({
    HEADER: 'header',
    HEADER_FIXED: 'header--fixed',
  });

  new BurgerMenu(
    {
      BURGER: 'burger',
      BURGER_OPEN: 'burger--open',
      HEADER_MENU: 'header__menu',
      HEADER_MENU_OPEN: 'header__menu--open',
      lABEL: {
        OPEN: 'Открыть меню',
        CLOSE: 'Закрыть меню',
      },
      PAGE_BODY: 'page__body',
      PAGE_BODY_NO_SCROLL: 'page__body--no-scroll',
      MENU_LINK: 'menu__link',
      BREAKPOINT: 768,
      MAIN: 'main',
    },
    headerFixed,
  );

  new Modal({
    MODAL_ID: 'feedback-modal',
    OPEN_ATTR: 'data-modal-open',
    CLOSE_ATTR: 'data-modal-close',
    PAGE_BODY: 'page__body',
    PAGE_BODY_NO_SCROLL: 'page__body--no-scroll',
  });
} catch (error) {
  console.error(error);
}

try {
  new MediaGallery({
    MODAL_ID: 'mediaModal',
    THUMBS_ID: 'modalThumbs',
    VIEWER_ID: 'modalViewer',
    CAPTION_ID: 'modalCaption',
    CARD_CLASS: 'event-card',
    OPEN_CLASS: 'is-open',
    CLOSE_ATTR: 'data-close-modal',
    THUMB_CLASS: 'modal-thumb',
    THUMB_ACTIVE_CLASS: 'is-active',
    THUMB_PLAY_CLASS: 'modal-thumb__play',
    PAGE_BODY: 'page_body',
    PAGE_BODY_NO_SCROLL: 'page_body--no-scroll',
  });
} catch (error) {
  console.error(error);
}

new HeroSlider({
  SLIDER_ID: 'heroSlider',
  INTERVAL: 5000, // смена слайда каждые 5 секунд
});

const yearEl = document.getElementById('current-year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const cookieBanner = document.getElementById('cookieBanner');
const cookieAccept = document.getElementById('cookieAccept');

if (cookieBanner && cookieAccept) {
  if (!localStorage.getItem('kontrasty_cookie_accepted')) {
    cookieBanner.hidden = false;
  }

  cookieAccept.addEventListener('click', () => {
    localStorage.setItem('kontrasty_cookie_accepted', 'true');
    cookieBanner.hidden = true;
  });
}
