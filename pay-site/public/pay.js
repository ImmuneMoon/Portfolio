/**
 * Wires the payment view on pay.fulllioncreativeworks.com to Paddle's checkout events.
 *
 * Only runs its view logic when the page was opened from a payment link (the head script
 * set data-view="payment"). It reads each product's key, Paddle name match and policy
 * links from the store view's <article data-product> elements, so those articles are the
 * one place product details live. The inline script in index.html queues Paddle's events
 * in window.fcwPaddleEvents and also fires them as "fcw-paddle" events; this module
 * handles the queued ones first, then new ones as they come.
 */

import { INITIAL_STATE, nextState } from './pay-view.js';

const isPaymentView = document.documentElement.dataset.view === 'payment';

/** Each product's key, match phrase, display name and policy links, read from the store view. */
function readProducts() {
  return [...document.querySelectorAll('article[data-product]')].map((article) => ({
    key: article.dataset.product,
    match: article.dataset.paddleMatch,
    name: article.querySelector('h2')?.textContent ?? '',
    policies: article.querySelector('.policies'),
  }));
}

/** Shows the message for the current stage and, once known, the product's name and policies. */
function render(state, products) {
  for (const message of document.querySelectorAll('[data-stage]')) {
    message.hidden = message.dataset.stage !== state.stage;
  }
  const holder = document.getElementById('payment-product');
  const product = products.find((p) => p.key === state.productKey);
  if (!holder || !product || holder.dataset.product === product.key) return;
  holder.dataset.product = product.key;
  holder.querySelector('.product-name').textContent = product.name;
  holder.querySelector('.policies')?.replaceWith(product.policies.cloneNode(true));
  holder.hidden = false;
}

function start() {
  const products = readProducts();
  let state = INITIAL_STATE;
  const handle = (event) => {
    const next = nextState(state, event, products);
    if (next !== state) console.info(`Payment view: ${event.name} → ${next.stage}${next.productKey ? ` (${next.productKey})` : ''}`);
    state = next;
    render(state, products);
  };
  (window.fcwPaddleEvents ?? []).forEach(handle);
  window.addEventListener('fcw-paddle', (e) => handle(e.detail));
  render(state, products);
}

if (isPaymentView) start();
