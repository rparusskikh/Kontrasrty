export default class Modal {
  constructor(config) {
    this.modal = document.getElementById(config.MODAL_ID);
    this.openButtons = document.querySelectorAll(`[${config.OPEN_ATTR}]`);
    this.closeButton = this.modal?.querySelector(`[${config.CLOSE_ATTR}]`);
    this.body = document.querySelector(`.${config.PAGE_BODY}`);
    this.noScrollClass = config.PAGE_BODY_NO_SCROLL;

    if (this.modal && this.openButtons.length) {
      this.init();
    }
  }

  init() {
    this.openButtons.forEach((btn) => {
      btn.addEventListener('click', () => this.open());
    });

    this.closeButton?.addEventListener('click', () => this.close());

    // Закрытие по клику на темный фон
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });

    // Возврат прокрутки при закрытии через клавишу Esc
    this.modal.addEventListener('close', () => {
      this.body?.classList.remove(this.noScrollClass);
    });
  }

  open() {
    this.modal.showModal();
    this.body?.classList.add(this.noScrollClass);
  }

  close() {
    this.modal.close();
    this.body?.classList.remove(this.noScrollClass);
  }
}

