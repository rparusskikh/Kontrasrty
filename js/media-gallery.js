export default class MediaGallery {
  constructor(config) {
    this.config = config;
    this.modal = document.getElementById(config.MODAL_ID);
    this.cards = document.querySelectorAll(`.${config.CARD_CLASS}`);

    if (!this.modal || !this.cards.length) {
      return;
    }

    this.thumbsContainer = document.getElementById(config.THUMBS_ID);
    this.viewer = document.getElementById(config.VIEWER_ID);
    this.caption = document.getElementById(config.CAPTION_ID);
    this.prevBtn = document.getElementById(config.PREV_ID || 'modalPrev');
    this.nextBtn = document.getElementById(config.NEXT_ID || 'modalNext');
    this.closeBtn = this.modal.querySelector(`[${config.CLOSE_ATTR}]:not(.media-modal__backdrop)`);
    this.closeTriggers = this.modal.querySelectorAll(`[${config.CLOSE_ATTR}]`);
    this.body = document.querySelector(`.${config.PAGE_BODY}`);

    this.currentItems = [];
    this.currentTitle = '';
    this.currentIndex = 0;
    this.lastFocusedElement = null;

    this.init();
  }

  init() {
    this.cards.forEach((card) => {
      this.updateCardBadge(card);

      card.addEventListener('click', () => this.open(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.open(card);
        }
      });
    });

    this.closeTriggers.forEach((el) => {
      el.addEventListener('click', () => this.close());
    });

    this.prevBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.prev();
    });

    this.nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.next();
    });

    document.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;

      if (e.key === 'Escape') {
        this.close();
      } else if (e.key === 'ArrowRight') {
        this.next();
      } else if (e.key === 'ArrowLeft') {
        this.prev();
      } else if (e.key === 'Tab') {
        this.trapFocus(e);
      }
    });
  }

  updateCardBadge(card) {
    const badge = card.querySelector('.event-card__count');
    if (!badge) return;

    let items = [];
    try {
      items = JSON.parse(card.dataset.gallery || '[]');
    } catch {
      return;
    }

    if (!items.length) {
      badge.style.display = 'none';
      return;
    }

    const hasImages = items.some((item) => item.type === 'image');
    const hasVideos = items.some((item) => item.type === 'video');

    let label = '';
    if (hasImages && hasVideos) {
      label = 'Фото и видео';
    } else if (hasVideos) {
      label = `${items.length} видео`;
    } else {
      label = `${items.length} медиа`;
    }

    badge.textContent = label;
  }

  isOpen() {
    return this.modal.classList.contains(this.config.OPEN_CLASS);
  }

  trapFocus(e) {
    const focusableSelectors = 'button:not([disabled]):not(.is-hidden), [href], input:not([disabled]), iframe, video, [tabindex]:not([tabindex="-1"])';
    const focusableElements = Array.from(this.modal.querySelectorAll(focusableSelectors)).filter(
      (el) => el.offsetParent !== null
    );

    if (!focusableElements.length) return;

    const firstEl = focusableElements[0];
    const lastEl = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstEl || !this.modal.contains(document.activeElement)) {
        e.preventDefault();
        lastEl.focus();
      }
    } else if (document.activeElement === lastEl || !this.modal.contains(document.activeElement)) {
      e.preventDefault();
      firstEl.focus();
    }
  }

  open(card) {
    try {
      this.currentItems = JSON.parse(card.dataset.gallery || '[]');
    } catch (error) {
      console.error('Ошибка чтения data-gallery:', error);
      this.currentItems = [];
    }

    if (!this.currentItems.length) return;

    this.lastFocusedElement = document.activeElement;

    const hasMultiple = this.currentItems.length > 1;
    this.prevBtn?.classList.toggle('is-hidden', !hasMultiple);
    this.nextBtn?.classList.toggle('is-hidden', !hasMultiple);

    this.currentTitle = card.dataset.title || '';
    this.renderThumbs(card);
    this.renderSlide(0);

    this.modal.classList.add(this.config.OPEN_CLASS);
    this.modal.setAttribute('aria-hidden', 'false');
    this.body?.classList.add(this.config.PAGE_BODY_NO_SCROLL);

    requestAnimationFrame(() => {
      this.closeBtn?.focus();
    });
  }

  close() {
    this.modal.classList.remove(this.config.OPEN_CLASS);
    this.modal.setAttribute('aria-hidden', 'true');
    if (this.viewer) {
      this.viewer.innerHTML = '';
    }
    this.body?.classList.remove(this.config.PAGE_BODY_NO_SCROLL);

    if (this.lastFocusedElement && typeof this.lastFocusedElement.focus === 'function') {
      this.lastFocusedElement.focus();
      this.lastFocusedElement = null;
    }
  }

  next() {
    if (this.currentItems.length <= 1) return;
    const nextIndex = (this.currentIndex + 1) % this.currentItems.length;
    this.renderSlide(nextIndex);
  }

  prev() {
    if (this.currentItems.length <= 1) return;
    const prevIndex = (this.currentIndex - 1 + this.currentItems.length) % this.currentItems.length;
    this.renderSlide(prevIndex);
  }

  renderThumbs(card) {
    if (!this.thumbsContainer) return;
    this.thumbsContainer.innerHTML = '';

    const fallbackImg = card.querySelector('img')?.src || '';

    this.currentItems.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = this.config.THUMB_CLASS;
      btn.setAttribute('aria-label', `Слайд ${index + 1}`);

      const thumbImg = document.createElement('img');
      thumbImg.src = item.type === 'video' ? (item.thumb || fallbackImg) : item.src;
      thumbImg.alt = '';
      btn.appendChild(thumbImg);

      if (item.type === 'video') {
        const playBadge = document.createElement('span');
        playBadge.className = this.config.THUMB_PLAY_CLASS;
        playBadge.textContent = '▶';
        btn.appendChild(playBadge);
      }

      btn.addEventListener('click', () => this.renderSlide(index));
      this.thumbsContainer.appendChild(btn);
    });
  }

  renderSlide(index) {
    const item = this.currentItems[index];
    if (!item || !this.viewer) return;

    this.currentIndex = index;

    if (this.thumbsContainer) {
      const thumbs = this.thumbsContainer.querySelectorAll(`.${this.config.THUMB_CLASS}`);
      thumbs.forEach((btn, i) => {
        const isCurrent = i === index;
        btn.classList.toggle(this.config.THUMB_ACTIVE_CLASS, isCurrent);
        btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      });
    }

    this.viewer.innerHTML = '';

    if (item.type === 'video') {
      if (/\.(mp4|webm|ogg)$/i.test(item.src)) {
        const video = document.createElement('video');
        video.src = item.src;
        video.controls = true;
        video.autoplay = true;
        this.viewer.appendChild(video);
      } else {
        const iframe = document.createElement('iframe');
        iframe.src = item.src;
        iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        iframe.allowFullscreen = true;
        this.viewer.appendChild(iframe);
      }
    } else {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = this.currentTitle;
      this.viewer.appendChild(img);
    }

    if (this.caption) {
      this.caption.textContent = `${this.currentTitle} (${index + 1} из ${this.currentItems.length})`;
    }
  }
}
