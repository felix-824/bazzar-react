import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getClientConfig, imageUrl } from '../src/lib/config.ts'
test('production uses same-origin api mount and uploads by default', () => {
  assert.deepEqual(getClientConfig({ PROD: true }), { apiBase: '/api', imageBase: '' })
  assert.equal(imageUrl('uploads/products/apple.png'), '/uploads/products/apple.png')
  assert.equal(imageUrl('/uploads/members/avatar.png'), '/uploads/members/avatar.png')
})
test('explicit HTTPS API and CDN image configuration remains supported', () => {
  const config = getClientConfig({ PROD: true, VITE_API_BASE_URL: 'https://api.example/api/', VITE_IMAGE_BASE_URL: 'https://cdn.example/' })
  assert.equal(config.apiBase, 'https://api.example/api')
  assert.equal(imageUrl('uploads/products/apple.png', config.imageBase), 'https://cdn.example/uploads/products/apple.png')
})
for (const value of ['http://api.example', '//api.example', 'https://fixture:fixture@api.example', '/api?key=fixture', '/api/../private']) {
  test('unsafe production public URL configuration fails closed', () => assert.throws(() => getClientConfig({ PROD: true, VITE_API_BASE_URL: value })))
}
test('legacy loopback upload references use public image configuration; external images are preserved', () => {
  assert.equal(imageUrl('http://localhost:3001/uploads/products/apple.png'), '/uploads/products/apple.png')
  assert.equal(imageUrl('https://cdn.example/apple.png'), 'https://cdn.example/apple.png')
  assert.equal(imageUrl(undefined), '')
})
test('malformed legacy image URLs do not crash product or profile rendering', () => {
  assert.equal(imageUrl('http://%'), '')
  assert.equal(imageUrl('https://'), '')
})
