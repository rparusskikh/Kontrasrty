export default class HeroSlider {
  constructor(config) {
    this.slider = document.getElementById(config.SLIDER_ID);
    if (!this.slider) return;

    this.slides = Array.from(this.slider.querySelectorAll('.hero-slider__slide'));
    this.prevBtn = this.slider.querySelector('.hero-slider__arrow--prev');
    this.nextBtn = this.slider.querySelector('.hero-slider__arrow--next');
    this.dotsContainer = this.slider.querySelector('.hero-slider__dots');
    this.intervalTime = config.INTERVAL || 5000;

    if (this.slides.length <= 1) return;

    this.currentIndex = 0;
    this.timer = null;
    this.touchStartX = 0;

    this.init();
  }

  init() {
    this.createDots();
    this.bindEvents();
    this.startAutoplay();
  }

  createDots() {
    if (!this.dotsContainer) return;
    this.dotsContainer.innerHTML = '';

    this.dots = this.slides.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-slider__dot';
      dot.ariaLabel = `Слайд ${index + 1}`;
      if (index === 0) dot.classList.add('is-active');

      dot.addEventListener('click', () => {
        this.goTo(index);
        this.restartAutoplay();
      });

      this.dotsContainer.appendChild(dot);
      return dot;
    });
  }

  bindEvents() {
    this.prevBtn?.addEventListener('click', () => {
      this.prev();
      this.restartAutoplay();
    });

    this.nextBtn?.addEventListener('click', () => {
      this.next();
      this.restartAutoplay();
    });

    this.slider.addEventListener('mouseenter', () => this.stopAutoplay());
    this.slider.addEventListener('mouseleave', () => this.startAutoplay());

    this.slider.addEventListener('touchstart', (e) => {
      this.touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    this.slider.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - this.touchStartX;
      if (Math.abs(diff) > 50) {
        diff < 0 ? this.next() : this.prev();
        this.restartAutoplay();
      }
    }, { passive: true });
  }

  goTo(index) {
    this.slides[this.currentIndex].classList.remove('is-active');
    this.dots?.[this.currentIndex]?.classList.remove('is-active');

    this.currentIndex = (index + this.slides.length) % this.slides.length;

    this.slides[this.currentIndex].classList.add('is-active');
    this.dots?.[this.currentIndex]?.classList.add('is-active');
  }

  next() {
    this.goTo(this.currentIndex + 1);
  }

  prev() {
    this.goTo(this.currentIndex - 1);
  }

  startAutoplay() {
    this.stopAutoplay();
    this.timer = setInterval(() => this.next(), this.intervalTime);
  }

  stopAutoplay() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  restartAutoplay() {
    this.startAutoplay();
  }
}
