import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'

const DELIVERY_FEE = 900
const FREE_DELIVERY_THRESHOLD = 15000
const MAX_ITEMS = 50

const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function deliveryFrom(body) {
  return {
    fullName: text(body?.fullName),
    phone: text(body?.phone),
    wilaya: text(body?.wilaya),
    city: text(body?.city),
    address: text(body?.address),
    notes: text(body?.notes),
  }
}

function deliveryError(delivery) {
  if (delivery.fullName.length < 2) return 'Please enter the full delivery name'
  if (delivery.fullName.length > 80) return 'Delivery name is too long'

  const digits = delivery.phone.replace(/\D/g, '')
  if (!/^[+\d\s().-]+$/.test(delivery.phone) || digits.length < 9 || digits.length > 15) {
    return 'Please enter a valid phone number'
  }

  if (delivery.wilaya.length < 2) return 'Please enter the wilaya'
  if (delivery.city.length < 2) return 'Please enter the city or commune'
  if (delivery.address.length < 5) return 'Please enter a complete delivery address'
  if (delivery.address.length > 300) return 'Delivery address is too long'
  if (delivery.notes.length > 500) return 'Delivery notes are too long'

  return ''
}

function quantitiesFrom(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Your cart is empty' }
  }

  if (items.length > MAX_ITEMS) {
    return { error: 'Too many different products in one order' }
  }

  const quantities = new Map()

  for (const item of items) {
    const id = String(item?.productId || item?.product || item?.id || '')
    const qty = Number(item?.qty)

    if (!mongoose.isValidObjectId(id)) {
      return { error: 'One of the products is invalid' }
    }

    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return { error: 'Product quantities must be between 1 and 99' }
    }

    const total = (quantities.get(id) || 0) + qty

    if (total > 99) {
      return { error: 'Product quantities must be between 1 and 99' }
    }

    quantities.set(id, total)
  }

  return { quantities }
}

export async function createOrder(req, res) {
  if (!req.user.local) {
    return res
      .status(403)
      .json({ message: 'A local account is required to place an order' })
  }

  const delivery = deliveryFrom(req.body?.delivery)
  const problem = deliveryError(delivery)

  if (problem) {
    return res.status(400).json({ message: problem })
  }

  const parsed = quantitiesFrom(req.body?.items)

  if (parsed.error) {
    return res.status(400).json({ message: parsed.error })
  }

  const ids = [...parsed.quantities.keys()]
  const products = await Product.find({ _id: { $in: ids } })

  if (products.length !== ids.length) {
    return res
      .status(404)
      .json({ message: 'One or more products are no longer available' })
  }

  const byId = new Map(products.map((product) => [String(product._id), product]))
  const groups = new Map()
  let subtotal = 0

  for (const [id, qty] of parsed.quantities.entries()) {
    const product = byId.get(id)

    if (product.stock < qty) {
      return res.status(409).json({
        message: `Only ${product.stock} left of ${product.name}`,
      })
    }

    const sellerKey = product.owner ? String(product.owner) : 'none'
    let group = groups.get(sellerKey)

    if (!group) {
      group = { seller: product.owner || null, items: [], subtotal: 0 }
      groups.set(sellerKey, group)
    }

    group.items.push({
      product: product._id,
      name: product.name,
      price: product.price,
      qty,
      imageUrl: product.imageUrl,
    })
    group.subtotal += product.price * qty
    subtotal += product.price * qty
  }

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
  const decremented = []
  const created = []

  try {
    for (const [id, qty] of parsed.quantities.entries()) {
      const updated = await Product.findOneAndUpdate(
        { _id: id, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true },
      )

      if (!updated) {
        const error = new Error('A product ran out of stock, please refresh your cart')
        error.status = 409
        throw error
      }

      decremented.push({ id, qty })
    }

    const batchId = new mongoose.Types.ObjectId().toString()
    let index = 0

    for (const group of groups.values()) {
      const fee = index === 0 ? deliveryFee : 0
      const order = await Order.create({
        buyer: req.user.id,
        buyerName: req.user.name || req.user.email || 'Customer',
        buyerEmail: req.user.email || '',
        seller: group.seller,
        items: group.items,
        delivery,
        subtotal: group.subtotal,
        deliveryFee: fee,
        total: group.subtotal + fee,
        batchId,
      })

      created.push(order)
      index += 1
    }

    res.status(201).json({ orders: created, total: subtotal + deliveryFee })
  } catch (err) {
    await Promise.allSettled(
      decremented.map(({ id, qty }) =>
        Product.updateOne({ _id: id }, { $inc: { stock: qty } }),
      ),
    )

    if (created.length > 0) {
      await Order.deleteMany({ _id: { $in: created.map((order) => order._id) } })
    }

    if (err.status) {
      return res.status(err.status).json({ message: err.message })
    }

    throw err
  }
}

export async function myOrders(req, res) {
  if (!req.user.local) {
    return res
      .status(403)
      .json({ message: 'A local account is required to see orders' })
  }

  const orders = await Order.find({ buyer: req.user.id })
    .sort({ createdAt: -1 })
    .populate('seller', 'name')

  res.json(orders)
}

export async function sellerOrders(req, res) {
  if (!req.user.local) {
    return res
      .status(403)
      .json({ message: 'A local account is required to see orders' })
  }

  const filter = req.user.role === 'admin' ? {} : { seller: req.user.id }
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .populate('seller', 'name')

  res.json(orders)
}

export async function updateOrderStatus(req, res) {
  if (!req.user.local) {
    return res
      .status(403)
      .json({ message: 'A local account is required to manage orders' })
  }

  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid order id' })
  }

  const status = text(req.body?.status)

  if (!Object.hasOwn(NEXT_STATUS, status)) {
    return res.status(400).json({ message: 'Invalid order status' })
  }

  const order = await Order.findById(id)

  if (!order) {
    return res.status(404).json({ message: 'Order not found' })
  }

  const isAdmin = req.user.role === 'admin'
  const isSeller =
    order.seller && order.seller.toString() === String(req.user.id)

  if (!isAdmin && !isSeller) {
    return res.status(403).json({ message: 'This order does not belong to you' })
  }

  if (!NEXT_STATUS[order.status].includes(status)) {
    return res.status(400).json({
      message: `Cannot change an order from ${order.status} to ${status}`,
    })
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { $set: { status } },
    { new: true },
  )

  if (!updated) {
    return res.status(409).json({
      message: 'This order was already updated, refresh and try again',
    })
  }

  if (status === 'cancelled') {
    await Promise.allSettled(
      order.items.map((item) =>
        Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.qty } },
        ),
      ),
    )
  }

  res.json(updated)
}
