/**
 * The decisions behind pay.fulllioncreativeworks.com's payment view, kept free of the
 * page (no DOM) so pay-view.test.mjs can run them in Node.
 *
 * The page has two views. Visitors without a payment link see the store view, which lists
 * both products. Customers who arrive from a Paddle email (a link with ?_ptxn=) see the
 * payment view instead, which shows no catalog and, once Paddle says which product the
 * transaction is for, names only that product. These functions decide what the payment
 * view shows as Paddle's checkout events arrive, and whether the customer can reopen it.
 */

/** Where the payment view is in its life, shown by pay.js as one message each. */
export const STAGE = Object.freeze({
  WAITING: 'waiting', // the page has loaded; Paddle hasn't opened the checkout yet
  OPEN: 'open', // the checkout is showing over the page
  DONE: 'done', // the customer paid
  CLOSED: 'closed', // the checkout was closed before paying; it can be reopened
  UNAVAILABLE: 'unavailable', // Paddle couldn't open it (expired, already paid, or invalid)
});

/** The state the payment view starts in. */
export const INITIAL_STATE = Object.freeze({ stage: STAGE.WAITING, productKey: null });

/** A Paddle transaction ID: "txn_" then lowercase letters and digits. */
const TRANSACTION_ID = /^txn_[a-z0-9]{10,64}$/;

/**
 * The transaction ID from the page's query string, or null when it's missing or malformed.
 * Only a well-formed ID is ever handed back to Paddle to reopen the checkout.
 *
 * @param {string} search  location.search, such as "?_ptxn=txn_01ab..."
 * @returns {string|null}
 */
export function transactionIdFrom(search) {
  const id = new URLSearchParams(search).get('_ptxn') ?? '';
  return TRANSACTION_ID.test(id) ? id : null;
}

/**
 * Works out which product a checkout is for, from the items Paddle reports.
 *
 * @param {Array<{product?: {name?: string}}>} items  the checkout's items, from Paddle's event data
 * @param {Array<{key: string, match: string}>} products  each product's key and a lowercase
 *   phrase its Paddle product names contain, such as "pocket tabs"
 * @returns {string|null} the product's key, or null when no product matches or the items
 *   match more than one product (then the page names neither, rather than guess)
 */
export function matchProductKey(items, products) {
  const names = (Array.isArray(items) ? items : [])
    .map((item) => String(item?.product?.name ?? '').toLowerCase())
    .filter(Boolean);
  const keys = new Set(
    products.filter((p) => names.some((name) => name.includes(p.match))).map((p) => p.key),
  );
  return keys.size === 1 ? [...keys][0] : null;
}

/**
 * Moves the payment view on by one Paddle checkout event.
 *
 * @param {{stage: string, productKey: string|null}} state  the current state
 * @param {{name?: string, data?: {items?: Array}}} event  a Paddle.js event (eventCallback)
 * @param {Array<{key: string, match: string}>} products  as for matchProductKey
 * @returns {{stage: string, productKey: string|null}} the next state; unknown events change nothing
 */
export function nextState(state, event, products) {
  switch (event?.name) {
    case 'checkout.loaded':
      return { stage: STAGE.OPEN, productKey: matchProductKey(event.data?.items, products) ?? state.productKey };
    case 'checkout.completed':
      return { ...state, stage: STAGE.DONE };
    case 'checkout.closed':
      // Paddle also sends "closed" after a completed checkout, or after an error; keep
      // those messages then.
      return state.stage === STAGE.DONE || state.stage === STAGE.UNAVAILABLE ? state : { ...state, stage: STAGE.CLOSED };
    case 'checkout.error':
      // A paid checkout stays paid; anything else can't be reopened from this link.
      return state.stage === STAGE.DONE ? state : { ...state, stage: STAGE.UNAVAILABLE };
    default:
      return state;
  }
}

/**
 * Whether to offer the "Reopen the payment window" button: only after the customer closed
 * an unpaid checkout, and only when the page has a well-formed transaction ID to reopen.
 *
 * @param {{stage: string}} state
 * @param {string|null} transactionId  from transactionIdFrom
 * @returns {boolean}
 */
export function canReopen(state, transactionId) {
  return state.stage === STAGE.CLOSED && Boolean(transactionId);
}
