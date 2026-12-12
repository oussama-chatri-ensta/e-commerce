import mongoose from 'mongoose'
import Product from '../models/Product.js'

const PRODUCT_FIELDS = [
  'name',
  'description',
  'price',
  'category',
  'imageUrl',
  'stock',
]

function productFields(body) {
  const data = {}

  for (const field of PRODUCT_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field]
    }
  }

  return data
}

function canManage(user, product) {
  if (user.role === 'admin') {
    return true
  }

  return Boolean(product.owner && product.owner.toString() === user.id)
}

export async function listProducts(req, res) {
  const products = await Product.find().sort({ createdAt: -1 })
  res.json(products)
}

export async function getProduct(req, res) {
  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid product id' })
  }

  const product = await Product.findById(id)

  if (!product) {
    return res.status(404).json({ message: 'Product not found' })
  }

  res.json(product)
}

export async function createProduct(req, res) {
  if (!req.user.local) {
    return res
      .status(403)
      .json({ message: 'A local account is required to publish products' })
  }

  const product = await Product.create({
    ...productFields(req.body || {}),
    owner: req.user.id,
  })

  res.status(201).json(product)
}

export async function updateProduct(req, res) {
  if (!req.user.local) {
    return res
      .status(403)
      .json({ message: 'A local account is required to manage products' })
  }

  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid product id' })
  }

  const product = await Product.findById(id)

  if (!product) {
    return res.status(404).json({ message: 'Product not found' })
  }

  if (!canManage(req.user, product)) {
    return res
      .status(403)
      .json({ message: 'You can only edit products you published' })
  }

  Object.assign(product, productFields(req.body || {}))
  await product.save()

  res.json(product)
}

export async function deleteProduct(req, res) {
  if (!req.user.local) {
    return res
      .status(403)
      .json({ message: 'A local account is required to manage products' })
  }

  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid product id' })
  }

  const product = await Product.findById(id)

  if (!product) {
    return res.status(404).json({ message: 'Product not found' })
  }

  if (!canManage(req.user, product)) {
    return res
      .status(403)
      .json({ message: 'You can only delete products you published' })
  }

  await product.deleteOne()

  res.json({ message: 'Product deleted' })
}
