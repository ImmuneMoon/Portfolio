/**
 * Wires the payment view on pay.fulllioncreativeworks.com to Paddle's checkout events.
 *
 * Only runs its view logic when the page was opened from a payment link (the head script
 * set data-view="payment"). It reads each product's key, Paddle name match, site, policy
 * links and name from the store view's <article data-product> elements, so those articles
 * are the one place product details live. The inline script in index.html queues Paddle's
 * events in window.fcwPaddleEvents and also fires them as "fcw-paddle" events; this module
 * handles the queued ones first, then new ones as they come.
 *
 * Paddle.js opens the ?_ptxn= checkout by itself. The one place this page opens a checkout
 * is reopenCheckout(), and only when the customer clicks "Reopen the payment window" after
 * closing an unpaid one.
 */

import { INITIAL_STATE, STAGE, canReopen, nextState, transactionIdFrom } from './pay-view.js';

const isPaymentView = document.documentElement.dataset.view === 'payment';

/** Each product's key, match phrase, site, display name and policy links, read from the store view. */
function readProducts() {
  return [...document.querySelectorAll('article[data-product]')].map((article) => ({
    key: article.dataset.product,
    match: article.dataset.paddleMatch,
    site: article.dataset.site,
    name: article.querySelector('h2')?.textContent ?? '',
    policies: article.querySelector('.policies'),
  }));
}

/** Opens the same unpaid checkout again, for a customer who closed it by mistake. */
function reopenCheckout(transactionId) {
  if (!window.Paddle?.Checkout) {
    console.error('Payment view: Paddle.js is not ready, so the checkout cannot be reopened.');
    return;
  }
  console.info('Payment view: reopening the checkout');
  window.Paddle.Checkout.open({ transactionId });
}

/** Shows the message for the current stage, the product once known, and the reopen and back actions. */
function render(state, products, transactionId) {
  for (const message of document.querySelectorAll('[data-stage]')) {
    message.hidden = message.dataset.stage !== state.stage;
  }

  const product = products.find((p) => p.key === state.productKey);
  const holder = document.getElementById('payment-product');
  if (holder && product && holder.dataset.product !== product.key) {
    holder.dataset.product = product.key;
    holder.querySelector('.product-name').textContent = product.name;
    holder.querySelector('.policies')?.replaceWith(product.policies.cloneNode(true));
    holder.hidden = false;
  }

  const reopen = document.getElementById('reopen-checkout');
  if (reopen) reopen.hidden = !canReopen(state, transactionId);

  // Back to the customer's own product, once the checkout isn't showing over the page.
  const back = document.getElementById('back-to-product');
  const showBack = Boolean(product?.site) && state.stage !== STAGE.OPEN && state.stage !== STAGE.WAITING;
  if (back) {
    back.hidden = !showBack;
    if (showBack) {
      back.href = product.site;
      back.querySelector('.product-name').textContent = product.name;
    }
  }
}

function start() {
  const products = readProducts();
  const transactionId = transactionIdFrom(location.search);
  let state = INITIAL_STATE;
  const handle = (event) => {
    const next = nextState(state, event, products);
    if (next !== state) console.info(`Payment view: ${event.name} → ${next.stage}${next.productKey ? ` (${next.productKey})` : ''}`);
    state = next;
    render(state, products, transactionId);
  };
  document.getElementById('reopen-checkout')?.addEventListener('click', () => reopenCheckout(transactionId));
  (window.fcwPaddleEvents ?? []).forEach(handle);
  window.addEventListener('fcw-paddle', (e) => handle(e.detail));
  render(state, products, transactionId);
}

if (isPaymentView) start();
