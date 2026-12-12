export default function canManageProduct(user, product) {
  if (!user || !product) return false
  if (user.role === 'admin') return true

  const userId = user.id || user._id
  const ownerId =
    product.owner && typeof product.owner === 'object'
      ? product.owner.id || product.owner._id
      : product.owner

  return Boolean(userId && ownerId && String(userId) === String(ownerId))
}
