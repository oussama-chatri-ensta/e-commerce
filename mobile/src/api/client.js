export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://e-commerce-0y7x.onrender.com/api'

async function request(path, options = {}) {
  const baseHeaders = options.body ? { 'Content-Type': 'application/json' } : {}
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...baseHeaders, ...options.headers },
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    // Keep the API error message when the response has one.
    const error = new Error(data.message || `Request failed (${res.status})`)
    error.status = res.status
    throw error
  }

  return data
}

export function getProducts() {
  return request('/products')
}

export function getProduct(id) {
  return request(`/products/${id}`)
}

export function loginRequest(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function getMe(token) {
  return request('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function registerRequest(name, email, password) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
}

export function createProduct(product, token) {
  return request('/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(product),
  })
}

export function updateProduct(id, product, token) {
  return request(`/products/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(product),
  })
}

export function deleteProduct(id, token) {
  return request(`/products/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function createOrder(items, delivery, token) {
  return request('/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ items, delivery }),
  })
}

export function getMyOrders(token) {
  return request('/orders/mine', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function getSellerOrders(token) {
  return request('/orders/seller', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function updateOrderStatus(id, status, token) {
  return request(`/orders/${id}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  })
}
