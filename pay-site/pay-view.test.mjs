// Tests for pay-site/public/pay-view.js, the payment view's decisions.
// Run: node --test pay-site/   (check-pay-site.mjs runs them too)

import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STATE, STAGE, canReopen, matchProductKey, nextState, transactionIdFrom } from './public/pay-view.js';

const PRODUCTS = [
  { key: 'pocket-tabs', match: 'pocket tabs' },
  { key: 'waypoint-vtt', match: 'waypoint' },
];
const item = (name) => ({ product: { name } });

test('matches a checkout to its one product, ignoring case', () => {
  assert.equal(matchProductKey([item('Pocket Tabs Plus')], PRODUCTS), 'pocket-tabs');
  assert.equal(matchProductKey([item('WAYPOINT VTT GM Plus')], PRODUCTS), 'waypoint-vtt');
});

test('names no product when none or both match', () => {
  assert.equal(matchProductKey([item('Something else')], PRODUCTS), null);
  assert.equal(matchProductKey([item('Pocket Tabs Plus'), item('Waypoint VTT GM')], PRODUCTS), null);
  assert.equal(matchProductKey(undefined, PRODUCTS), null);
  assert.equal(matchProductKey([{}], PRODUCTS), null);
});

test('checkout.loaded opens the view and sets the product', () => {
  const state = nextState(INITIAL_STATE, { name: 'checkout.loaded', data: { items: [item('Pocket Tabs Plus')] } }, PRODUCTS);
  assert.deepEqual(state, { stage: STAGE.OPEN, productKey: 'pocket-tabs' });
});

test('closing after paying keeps the paid message', () => {
  let state = nextState(INITIAL_STATE, { name: 'checkout.loaded', data: { items: [item('Waypoint VTT GM')] } }, PRODUCTS);
  state = nextState(state, { name: 'checkout.completed' }, PRODUCTS);
  state = nextState(state, { name: 'checkout.closed' }, PRODUCTS);
  assert.deepEqual(state, { stage: STAGE.DONE, productKey: 'waypoint-vtt' });
});

test('closing without paying shows the closed message', () => {
  const state = nextState({ stage: STAGE.OPEN, productKey: 'pocket-tabs' }, { name: 'checkout.closed' }, PRODUCTS);
  assert.equal(state.stage, STAGE.CLOSED);
});

test('other events change nothing', () => {
  assert.equal(nextState(INITIAL_STATE, { name: 'checkout.customer.created' }, PRODUCTS), INITIAL_STATE);
  assert.equal(nextState(INITIAL_STATE, undefined, PRODUCTS), INITIAL_STATE);
});

test('the real Waypoint VTT product names match Waypoint', () => {
  for (const name of ['Waypoint VTT Player', 'Waypoint VTT GM', 'Waypoint VTT GM Plus']) {
    assert.equal(matchProductKey([item(name)], PRODUCTS), 'waypoint-vtt', name);
  }
});

test('a checkout error makes the link unavailable, unless it was already paid', () => {
  const open = { stage: STAGE.OPEN, productKey: 'waypoint-vtt' };
  assert.equal(nextState(open, { name: 'checkout.error' }, PRODUCTS).stage, STAGE.UNAVAILABLE);
  const paid = { stage: STAGE.DONE, productKey: 'waypoint-vtt' };
  assert.equal(nextState(paid, { name: 'checkout.error' }, PRODUCTS).stage, STAGE.DONE);
});

test('closing after an error keeps the unavailable message', () => {
  const unavailable = { stage: STAGE.UNAVAILABLE, productKey: null };
  assert.equal(nextState(unavailable, { name: 'checkout.closed' }, PRODUCTS).stage, STAGE.UNAVAILABLE);
});

test('reads only a well-formed transaction ID from the address', () => {
  assert.equal(transactionIdFrom('?_ptxn=txn_01m9rhrqzancwchskq9az3vpg1'), 'txn_01m9rhrqzancwchskq9az3vpg1');
  assert.equal(transactionIdFrom(''), null);
  assert.equal(transactionIdFrom('?_ptxn=txn_test'), null);
  assert.equal(transactionIdFrom('?_ptxn=javascript:alert(1)'), null);
  assert.equal(transactionIdFrom('?_ptxn=TXN_01M9RHRQZANCWCHSKQ9AZ3VPG1'), null);
});

test('offers to reopen only a closed, unpaid checkout with a valid ID', () => {
  const id = 'txn_01m9rhrqzancwchskq9az3vpg1';
  assert.equal(canReopen({ stage: STAGE.CLOSED }, id), true);
  assert.equal(canReopen({ stage: STAGE.CLOSED }, null), false);
  for (const stage of [STAGE.WAITING, STAGE.OPEN, STAGE.DONE, STAGE.UNAVAILABLE]) {
    assert.equal(canReopen({ stage }, id), false, stage);
  }
});
