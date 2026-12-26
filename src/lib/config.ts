type ClientEnv = Record<string, string | boolean | undefined>
function baseUrl(value: string, production: boolean) {
  if (!value) return ''
  if (value.startsWith('/')) {
    if (value.startsWith('//') || !/^\/[a-zA-Z0-9/_-]*$/.test(value)) throw new Error('Invalid public URL configuration')
    return value.replace(/\/+$/, '')
  }
  const parsed = new URL(value)
  if (!(production ? ['https:'] : ['http:', 'https:']).includes(parsed.protocol) || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('Invalid public URL configuration')
  }
  return value.replace(/\/+$/, '')
}
export function getClientConfig(env: ClientEnv = {}) {
  return {
    apiBase: baseUrl(String(env.VITE_API_BASE_URL ?? '/api'), env.PROD === true),
    imageBase: baseUrl(String(env.VITE_IMAGE_BASE_URL ?? ''), env.PROD === true),
  }
}
export const clientConfig = getClientConfig(import.meta.env || {})
export function imageUrl(image?: string, imageBase = clientConfig.imageBase): string {
  if (!image) return ''
  if (/^https?:\/\//i.test(image)) {
    try {
      const url = new URL(image)
      if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || !url.pathname.startsWith('/uploads/')) return image
      image = url.pathname + url.search + url.hash
    } catch { return '' }
  }
  return `${imageBase}/${image.replace(/^\/+/, '')}`
}
