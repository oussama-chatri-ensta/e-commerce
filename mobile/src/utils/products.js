export function normalizeProduct(product) {
  const ownerId =
    product.owner && typeof product.owner === 'object'
      ? product.owner._id || product.owner.id
      : product.owner

  return {
    ...product,
    id: product._id || product.id,
    title: product.name || product.title,
    thumbnail: product.imageUrl || product.thumbnail,
    sub: product.category || product.sub || '',
    owner: ownerId || null,
    rating: product.rating || 4.2,
    reviews: product.reviews || 14,
  }
}

export function canManageProduct(user, product) {
  if (!user || !product) return false
  if (user.role === 'admin') return true

  const userId = user.id || user._id
  const ownerId =
    product.owner && typeof product.owner === 'object'
      ? product.owner.id || product.owner._id
      : product.owner

  return Boolean(userId && ownerId && String(userId) === String(ownerId))
}
