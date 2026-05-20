const BASE = '/api'

async function request(method, path, body, isFormData = false) {
  const opts = { method }
  if (body) {
    if (isFormData) {
      opts.body = body
    } else {
      opts.headers = { 'Content-Type': 'application/json' }
      opts.body = JSON.stringify(body)
    }
  }
  const res = await fetch(`${BASE}${path}`, opts)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

// ── Categories ────────────────────────────────────────────────
export const getCategories = () => request('GET', '/categories')

export const createCategory = (name, icon) =>
  request('POST', '/categories', { name, icon })

// ── Products ──────────────────────────────────────────────────
export const getProducts = () => request('GET', '/products')

export const createProduct = (formData) =>
  request('POST', '/products', formData, true)

export const getProductsByCategory = (categoryId) =>
  request('GET', `/categories/${categoryId}/products`)

// ── Orders ────────────────────────────────────────────────────
export const getOrders = () => request('GET', '/orders')

export const createOrder = (table, products) =>
  request('POST', '/orders', { table, products })

export const changeOrderStatus = (orderId, status) =>
  request('PATCH', `/orders/${orderId}`, { status })

export const cancelOrder = (orderId) =>
  request('DELETE', `/orders/${orderId}`)
