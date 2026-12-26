import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepareCheckoutAttempt, clearCheckoutAttempt } from '../src/lib/checkout.ts'
const items = [{ productId: 'product-a', itemQuantity: 2 }]
function fixture() {
  const values = new Map()
  let keys = 0
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  return { storage, key: () => `isolated-checkout-key-${++keys}`, values }
}
test('retry, double submission and reload preserve one checkout key', () => {
  const { storage, key } = fixture()
  const first = prepareCheckoutAttempt('member-a', items, undefined, storage, key)
  assert.equal(prepareCheckoutAttempt('member-a', items, first, storage, key).key, first.key)
  assert.equal(prepareCheckoutAttempt('member-a', items, undefined, storage, key).key, first.key)
})
test('changed cart and changed member use new independent keys', () => {
  const { storage, key } = fixture()
  const first = prepareCheckoutAttempt('member-a', items, undefined, storage, key)
  assert.notEqual(prepareCheckoutAttempt('member-a', [{ ...items[0], itemQuantity: 3 }], first, storage, key).key, first.key)
  assert.notEqual(prepareCheckoutAttempt('member-b', items, first, storage, key).key, first.key)
})
test('confirmed success clears the attempt and permits a deliberate identical new order', () => {
  const { storage, key, values } = fixture()
  const first = prepareCheckoutAttempt('member-a', items, undefined, storage, key)
  clearCheckoutAttempt(first, storage)
  assert.equal(values.size, 0)
  assert.notEqual(prepareCheckoutAttempt('member-a', items, undefined, storage, key).key, first.key)
})
test('late success cannot remove a newer checkout attempt', () => {
  const { storage, key, values } = fixture()
  const first = prepareCheckoutAttempt('member-a', items, undefined, storage, key)
  const next = prepareCheckoutAttempt('member-b', items, undefined, storage, key)
  clearCheckoutAttempt(first, storage)
  assert.equal(JSON.parse([...values.values()][0]).key, next.key)
})
test('malformed or unavailable storage retains safe in-memory retries', () => {
  const { storage, key, values } = fixture()
  values.set('bazzar.checkoutAttempt', '{')
  const first = prepareCheckoutAttempt('member-a', items, undefined, storage, key)
  const unavailable = { getItem() { throw new Error('Disabled') }, setItem() { throw new Error('Disabled') }, removeItem() { throw new Error('Disabled') } }
  assert.equal(prepareCheckoutAttempt('member-a', items, first, unavailable, key).key, first.key)
  assert.doesNotThrow(() => clearCheckoutAttempt(first, unavailable))
})
