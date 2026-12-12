import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { clearCart } from '../redux/actions/cartActions'
import {
  closeCheckout,
  openOrders,
  showToast,
} from '../redux/actions/uiActions'
import { createOrder } from '../api'
import { FREE_DELIVERY_THRESHOLD } from '../data/products'
import formatDzd from '../utils/formatDzd'
import { TruckIcon, XIcon } from './Icons'

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  wilaya: '',
  city: '',
  address: '',
  notes: '',
}

export default function CheckoutModal() {
  const dispatch = useDispatch()
  const open = useSelector((state) => state.ui.checkoutOpen)
  const items = useSelector((state) => state.cart.items)
  const token = useSelector((state) => state.auth.token)
  const user = useSelector((state) => state.auth.user)

  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const userName = user?.name || ''

  const subtotal = items.reduce((total, item) => total + item.price * item.qty, 0)
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 900
  const total = subtotal + delivery

  useEffect(() => {
    if (!open) return undefined

    setForm({ ...EMPTY_FORM, fullName: userName })
    setError('')

    const onKeyDown = (event) => {
      if (event.key === 'Escape') dispatch(closeCheckout())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, userName, dispatch])

  if (!open) return null

  const change = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!token) {
      setError('Please sign in before placing an order')
      return
    }

    if (items.length === 0) {
      setError('Your cart is empty')
      return
    }

    setLoading(true)

    try {
      const orderItems = items.map((item) => ({
        productId: item.id || item._id,
        qty: item.qty,
      }))
      await createOrder(orderItems, form, token)
      dispatch(clearCart())
      dispatch(closeCheckout())
      dispatch(showToast('Order placed — the seller will contact you soon.'))
      dispatch(openOrders())
    } catch (err) {
      setError(err.message || 'Could not place the order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="overlay modal-overlay" onClick={() => dispatch(closeCheckout())}>
      <div
        className="modal checkout-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Delivery details"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="overlay-close"
          onClick={() => dispatch(closeCheckout())}
          aria-label="Close"
        >
          <XIcon />
        </button>

        <div className="checkout-wrap">
          <div className="auth-head">
            <h2>Delivery details</h2>
            <p>
              The seller needs your phone number and address to deliver the order.
              Payment is cash on delivery.
            </p>
          </div>

          {error && <div className="form-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="c-name">Full name</label>
                <input
                  id="c-name"
                  type="text"
                  required
                  minLength="2"
                  maxLength="80"
                  placeholder="e.g. Oussama Chatri"
                  value={form.fullName}
                  onChange={change('fullName')}
                />
              </div>

              <div className="form-field">
                <label htmlFor="c-phone">Phone number</label>
                <input
                  id="c-phone"
                  type="tel"
                  required
                  placeholder="e.g. 0550 12 34 56"
                  value={form.phone}
                  onChange={change('phone')}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="c-wilaya">Wilaya</label>
                <input
                  id="c-wilaya"
                  type="text"
                  required
                  placeholder="e.g. Alger"
                  value={form.wilaya}
                  onChange={change('wilaya')}
                />
              </div>

              <div className="form-field">
                <label htmlFor="c-city">City / commune</label>
                <input
                  id="c-city"
                  type="text"
                  required
                  placeholder="e.g. Bab Ezzouar"
                  value={form.city}
                  onChange={change('city')}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="c-address">Delivery address</label>
              <input
                id="c-address"
                type="text"
                required
                minLength="5"
                maxLength="300"
                placeholder="Street, building, floor…"
                value={form.address}
                onChange={change('address')}
              />
            </div>

            <div className="form-field">
              <label htmlFor="c-notes">Notes (optional)</label>
              <textarea
                id="c-notes"
                rows="2"
                maxLength="500"
                placeholder="Delivery instructions or a landmark"
                value={form.notes}
                onChange={change('notes')}
              />
            </div>

            <div className="checkout-summary">
              <div>
                <TruckIcon />
                <span>
                  {items.reduce((count, item) => count + item.qty, 0)} item(s)
                </span>
              </div>
              <div>
                <span>Subtotal</span>
                <b>{formatDzd(subtotal)}</b>
              </div>
              <div>
                <span>Delivery</span>
                <b>{delivery === 0 ? 'Free' : formatDzd(delivery)}</b>
              </div>
              <div className="checkout-total">
                <span>Total</span>
                <b>{formatDzd(total)}</b>
              </div>
            </div>

            <div className="form-actions-row">
              <button
                type="button"
                className="btn ghost"
                onClick={() => dispatch(closeCheckout())}
              >
                Cancel
              </button>
              <button type="submit" className="btn primary" disabled={loading}>
                {loading ? 'Placing order…' : 'Place order'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
