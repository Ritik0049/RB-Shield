document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-remove-box]');
  if (!button) return;
  button.disabled = true;
  const root = window.Shopify?.routes?.root || '/';
  const cart = await fetch(`${root}cart.js`).then((r) => r.json());
  const updates = {};
  cart.items.forEach((item) => {
    if (item.properties?._box_id === button.dataset.removeBox) updates[item.key] = 0;
  });
  await fetch(`${root}cart/update.js`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updates }),
  });
  window.location.reload();
});