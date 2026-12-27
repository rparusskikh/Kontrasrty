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
    this.closeTriggers = this.modal.querySelectorAll(`[${config.CLOSE_ATTR}]`);
    this.body = document.querySelector(`.${config.PAGE_BODY}`);

    this.currentItems = [];
    this.currentTitle = '';
    this.currentIndex = 0;

    this.init();
  }

  init() {
    this.cards.forEach((card) => {
      card.addEventListener('click', () => this.open(card));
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
      }
    });
  }

  isOpen() {
    return this.modal.classList.contains(this.config.OPEN_CLASS);
  }

  open(card) {
    try {
      this.currentItems = JSON.parse(card.dataset.gallery || '[]');
    } catch (error) {
      console.error('Ошибка чтения data-gallery:', error);
      this.currentItems = [];
    }

    if (!this.currentItems.length) return;

    const hasMultiple = this.currentItems.length > 1;
    this.prevBtn?.classList.toggle('is-hidden', !hasMultiple);
    this.nextBtn?.classList.toggle('is-hidden', !hasMultiple);

    this.currentTitle = card.dataset.title || '';
    this.renderThumbs(card);
    this.renderSlide(0);

    this.modal.classList.add(this.config.OPEN_CLASS);
    this.modal.setAttribute('aria-hidden', 'false');
    this.body?.classList.add(this.config.PAGE_BODY_NO_SCROLL);
  }

  close() {
    document.activeElement?.blur();
    this.modal.classList.remove(this.config.OPEN_CLASS);
    this.modal.setAttribute('aria-hidden', 'true');
    if (this.viewer) {
      this.viewer.innerHTML = '';
    }
    this.body?.classList.remove(this.config.PAGE_BODY_NO_SCROLL);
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
        btn.classList.toggle(this.config.THUMB_ACTIVE_CLASS, i === index);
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
