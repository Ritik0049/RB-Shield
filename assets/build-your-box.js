// Build your box: pick N products, add them all to the cart in one request.
// Every line gets the same hidden _box_id so the cart can group them.
class BuildYourBox extends HTMLElement {
  connectedCallback() {
    this.boxSize = Number(this.dataset.boxSize) || 3;
    this.boxName = this.dataset.boxName || 'Box';
    this.moneyFormat = this.dataset.moneyFormat || '{{amount}}';
    this.selected = new Map(); // productId -> { variantId, title, image, price }

    this.countEl = this.querySelector('[data-count]');
    this.slotsEl = this.querySelector('[data-slots]');
    this.totalEl = this.querySelector('[data-total]');
    this.addBtn = this.querySelector('[data-add]');
    this.errorEl = this.querySelector('[data-error]');
    if (!this.addBtn) return; // no collection picked yet

    this.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-toggle]');
      if (toggle) this.toggle(toggle);
      const remove = e.target.closest('[data-remove]');
      if (remove) this.unselect(remove.dataset.remove);
    });
    this.addEventListener('change', (e) => {
      if (e.target.matches('[data-variant-select]')) this.changeVariant(e.target);
    });
    this.addBtn.addEventListener('click', () => this.addToCart());
    this.render();
  }

  toggle(btn) {
    const id = btn.dataset.productId;
    if (this.selected.has(id)) return this.unselect(id);
    if (this.selected.size >= this.boxSize) {
      return this.showError(`Your box is full. Remove an item to swap it.`);
    }
    this.selected.set(id, {
      variantId: btn.dataset.variantId,
      title: btn.dataset.title,
      image: btn.dataset.image,
      price: Number(btn.dataset.priceCents),
    });
    this.render();
  }

  unselect(id) {
    this.selected.delete(id);
    this.render();
  }

  changeVariant(select) {
    const card = select.closest('.byb__card');
    const btn = card.querySelector('[data-toggle]');
    const option = select.selectedOptions[0];
    const price = Number(option.dataset.priceCents);
    card.querySelector('[data-price]').textContent = this.formatMoney(price);
    if (!btn) return;
    btn.dataset.variantId = option.value;
    btn.dataset.priceCents = price;
    const item = this.selected.get(btn.dataset.productId);
    if (item) { item.variantId = option.value; item.price = price; }
    this.render();
  }

  render() {
    const entries = [...this.selected.entries()];
    const remaining = this.boxSize - entries.length;
    const total = entries.reduce((sum, [, item]) => sum + item.price, 0);

    this.querySelectorAll('[data-toggle]').forEach((btn) => {
      const on = this.selected.has(btn.dataset.productId);
      btn.setAttribute('aria-pressed', on);
      btn.classList.toggle('button--secondary', !on);
      btn.textContent = on ? 'Remove from box' : 'Add to box';
      btn.closest('.byb__card').classList.toggle('is-selected', on);
    });

    this.slotsEl.replaceChildren(
      ...Array.from({ length: this.boxSize }, (_, i) => {
        const li = document.createElement('li');
        li.className = 'byb__slot';
        const entry = entries[i];
        if (!entry) {
          li.classList.add('is-empty');
          li.textContent = `Slot ${i + 1}: empty`;
          return li;
        }
        const [productId, item] = entry;
        if (item.image) {
          const img = document.createElement('img');
          img.src = item.image;
          img.alt = '';
          img.width = 48;
          img.height = 48;
          li.append(img);
        }
        const name = document.createElement('span');
        name.className = 'byb__slot-title';
        name.textContent = item.title;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.dataset.remove = productId;
        remove.setAttribute('aria-label', `Remove ${item.title}`);
        remove.textContent = '×';
        li.append(name, remove);
        return li;
      })
    );

    this.countEl.textContent = `${entries.length} of ${this.boxSize} picked`;
    this.totalEl.textContent = this.formatMoney(total);
    this.addBtn.disabled = remaining !== 0;
    this.addBtn.textContent = remaining > 0 ? `Pick ${remaining} more` : `Add ${this.boxName} to cart`;
    if (remaining > 0) this.errorEl.hidden = true;
  }

  async addToCart() {
    if (this.selected.size !== this.boxSize) return;

    const boxId = Date.now().toString(36);
    const label = `${this.boxName} #${boxId.slice(-4).toUpperCase()}`;
    const drawer = document.querySelector('cart-drawer');

    const body = {
      items: [...this.selected.values()].map((item) => ({
        id: Number(item.variantId),
        quantity: 1,
        properties: { Box: label, _box_id: boxId },
      })),
    };
    if (drawer) {
      body.sections = drawer.getSectionsToRender().map((s) => s.id);
      body.sections_url = window.location.pathname;
    }

    this.addBtn.disabled = true;
    this.addBtn.textContent = 'Adding...';
    try {
      const res = await fetch(`${window.Shopify?.routes?.root || '/'}cart/add.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || data.status) throw new Error(data.description || 'Could not add your box. Please try again.');

      this.selected.clear();
      this.render();
      if (drawer) drawer.renderContents(data);
      else window.location.href = `${window.Shopify?.routes?.root || '/'}cart`;
    } catch (err) {
      this.showError(err.message);
      this.render();
    }
  }

  showError(message) {
    this.errorEl.textContent = message;
    this.errorEl.hidden = false;
  }

  formatMoney(cents) {
    const amount = cents / 100;
    const withDecimals = amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const noDecimals = Math.round(amount).toLocaleString('en-IN');
    return this.moneyFormat.replace(/\{\{\s*(\w+)\s*\}\}/, (_, key) =>
      key.includes('no_decimals') ? noDecimals : withDecimals
    );
  }
}

if (!customElements.get('build-your-box')) customElements.define('build-your-box', BuildYourBox);