import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { closeOrders, showToast } from '../redux/actions/uiActions'
import { fetchMyOrders, fetchSellerOrders, updateOrderStatus } from '../api'
import formatDzd from '../utils/formatDzd'
import { PackageIcon, RefreshIcon, XIcon } from './Icons'

const STATUS_ACTIONS = {
  pending: [
    { status: 'confirmed', label: 'Confirm order' },
    { status: 'cancelled', label: 'Cancel', danger: true },
  ],
  confirmed: [
    { status: 'shipped', label: 'Mark shipped' },
    { status: 'cancelled', label: 'Cancel', danger: true },
  ],
  shipped: [{ status: 'delivered', label: 'Mark delivered' }],
  delivered: [],
  cancelled: [],
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function statusLabel(status) {
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'
}

export default function OrdersPanel() {
  const dispatch = useDispatch()
  const open = useSelector((state) => state.ui.ordersOpen)
  const token = useSelector((state) => state.auth.token)
  const user = useSelector((state) => state.auth.user)

  const [tab, setTab] = useState('purchases')
  const [purchases, setPurchases] = useState([])
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const loadOrders = useCallback(async () => {
    if (!token) {
      setPurchases([])
      setSales([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const [mine, sold] = await Promise.all([
        fetchMyOrders(token),
        fetchSellerOrders(token),
      ])
      setPurchases(Array.isArray(mine) ? mine : [])
      setSales(Array.isArray(sold) ? sold : [])
    } catch (err) {
      setError(err.message || 'Could not load orders')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (!open) return undefined

    loadOrders()
    setTab('purchases')

    const onKeyDown = (event) => {
      if (event.key === 'Escape') dispatch(closeOrders())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, loadOrders, dispatch])

  if (!open) return null

  const changeStatus = async (order, status) => {
    setUpdatingId(order._id)
    setError('')

    try {
      await updateOrderStatus(order._id, status, token)
      setSales((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, status } : item,
        ),
      )
      setPurchases((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, status } : item,
        ),
      )
      dispatch(showToast(`Order #${order._id.slice(-6).toUpperCase()} is now ${status}`))
    } catch (err) {
      setError(err.message || 'Could not update the order')
    } finally {
      setUpdatingId('')
    }
  }

  const orders = tab === 'sales' ? sales : purchases
  const isSales = tab === 'sales'

  return (
    <div className="overlay" onClick={() => dispatch(closeOrders())}>
      <aside
        className="orders-panel"
        aria-label="Orders"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cart-head">
          <h2>
            Orders <span>({orders.length})</span>
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={() => dispatch(closeOrders())}
            aria-label="Close orders"
          >
            <XIcon />
          </button>
        </div>

        <div className="orders-tabs">
          <button
            type="button"
            className={tab === 'purchases' ? 'active' : undefined}
            onClick={() => setTab('purchases')}
          >
            My purchases
            <span>{purchases.length}</span>
          </button>
          <button
            type="button"
            className={tab === 'sales' ? 'active' : undefined}
            onClick={() => setTab('sales')}
          >
            {user?.role === 'admin' ? 'All sales' : 'Requests received'}
            <span>{sales.length}</span>
          </button>
        </div>

        {error && <div className="form-error orders-error">{error}</div>}

        {loading ? (
          <div className="status-box">
            <span className="loading-spinner" />
            <p>Loading orders…</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="cart-empty">
            <PackageIcon />
            <p>
              {isSales
                ? 'No orders yet. Requests for products you sell will appear here.'
                : 'You have not ordered anything yet.'}
            </p>
            <button
              type="button"
              className="link-btn"
              onClick={loadOrders}
            >
              <RefreshIcon /> Refresh
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order._id}>
                <header className="order-card-head">
                  <div>
                    <b>Order #{order._id.slice(-6).toUpperCase()}</b>
                    <span className="order-date">{formatDate(order.createdAt)}</span>
                  </div>
                  <span className={`order-status ${order.status}`}>
                    {statusLabel(order.status)}
                  </span>
                </header>

                {isSales ? (
                  <div className="order-contact">
                    <p>
                      <b>{order.buyerName}</b>
                      {order.buyerEmail ? ` · ${order.buyerEmail}` : ''}
                    </p>
                    <p className="order-phone">{order.delivery?.phone}</p>
                  </div>
                ) : (
                  <div className="order-contact">
                    <p>
                      {order.seller?.name
                        ? `Sold by ${order.seller.name}`
                        : 'Sold by a SouqDZ seller'}
                    </p>
                  </div>
                )}

                <ul className="order-items">
                  {order.items?.map((item, index) => (
                    <li key={`${item.product}-${index}`}>
                      <span>
                        {item.qty} × {item.name}
                      </span>
                      <b>{formatDzd(item.price * item.qty)}</b>
                    </li>
                  ))}
                </ul>

                <div className="order-delivery">
                  <p>
                    <b>Deliver to:</b> {order.delivery?.fullName}
                  </p>
                  <p>
                    {order.delivery?.address}, {order.delivery?.city},{' '}
                    {order.delivery?.wilaya}
                  </p>
                  {order.delivery?.notes && (
                    <p className="order-note">Note: {order.delivery.notes}</p>
                  )}
                </div>

                <footer className="order-card-foot">
                  <div>
                    <span>Total</span>
                    <b>{formatDzd(order.total)}</b>
                  </div>

                  {isSales && STATUS_ACTIONS[order.status]?.length > 0 && (
                    <div className="order-actions">
                      {STATUS_ACTIONS[order.status].map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          className={`btn small ${action.danger ? 'ghost danger' : 'primary'}`}
                          disabled={updatingId === order._id}
                          onClick={() => changeStatus(order, action.status)}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </footer>
              </article>
            ))}
          </div>
        )}
      </aside>
    </div>
  )
}
