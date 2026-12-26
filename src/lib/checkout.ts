type Item = { productId: string; itemQuantity: number }
export type CheckoutAttempt = { signature: string; key: string }
type AttemptStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const storageKey = 'bazzar.checkoutAttempt'

export function prepareCheckoutAttempt(owner: string, items: Item[], previous: CheckoutAttempt | undefined,
  storage: AttemptStorage | undefined, createKey = () => crypto.randomUUID()): CheckoutAttempt {
  const signature = JSON.stringify([owner, [...items].sort((a, b) => a.productId.localeCompare(b.productId))])
  if (previous?.signature === signature) return previous
  try {
    const saved: CheckoutAttempt = JSON.parse(storage?.getItem(storageKey) || 'null')
    if (saved?.signature === signature && typeof saved.key === 'string' && /^[a-zA-Z0-9_-]{16,128}$/.test(saved.key)) return saved
  } catch { /* Private-mode storage may be unavailable; retain the in-memory attempt. */ }
  const attempt = { signature, key: createKey() }
  try { storage?.setItem(storageKey, JSON.stringify(attempt)) } catch { /* In-memory retry remains available. */ }
  return attempt
}

export function clearCheckoutAttempt(attempt: CheckoutAttempt, storage: AttemptStorage | undefined): void {
  try {
    if (JSON.parse(storage?.getItem(storageKey) || 'null')?.key === attempt.key) storage?.removeItem(storageKey)
  } catch { /* Do not turn a confirmed successful checkout into a UI failure. */ }
}
