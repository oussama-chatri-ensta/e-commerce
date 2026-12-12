import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Header from './components/Header'
import Hero from './components/Hero'
import Toolbar from './components/Toolbar'
import ProductGrid from './components/ProductGrid'
import ProductModal from './components/ProductModal'
import CartDrawer from './components/CartDrawer'
import FavoritesPanel from './components/FavoritesPanel'
import AuthModal from './components/AuthModal'
import ProductFormModal from './components/ProductFormModal'
import CheckoutModal from './components/CheckoutModal'
import OrdersPanel from './components/OrdersPanel'
import Toast from './components/Toast'
import Footer from './components/Footer'
import { fetchMe } from './api'
import { authSuccess, logout } from './redux/actions/authActions'

export default function App() {
  const dispatch = useDispatch()
  const theme = useSelector((state) => state.ui.theme)
  const token = useSelector((state) => state.auth.token)
  const cartOpen = useSelector((state) => state.ui.cartOpen)
  const favoritesOpen = useSelector((state) => state.ui.favoritesOpen)
  const modalProduct = useSelector((state) => state.ui.product)
  const authModalOpen = useSelector((state) => state.ui.authModalOpen)
  const productFormOpen = useSelector((state) => state.ui.productFormOpen)
  const checkoutOpen = useSelector((state) => state.ui.checkoutOpen)
  const ordersOpen = useSelector((state) => state.ui.ordersOpen)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (!token) return undefined

    let active = true

    fetchMe(token)
      .then((user) => {
        if (active) dispatch(authSuccess(token, user))
      })
      .catch((err) => {
        if (active && err.status === 401) dispatch(logout())
      })

    return () => {
      active = false
    }
  }, [token, dispatch])

  useEffect(() => {
    document.body.classList.toggle(
      'no-scroll',
      cartOpen ||
        favoritesOpen ||
        Boolean(modalProduct) ||
        authModalOpen ||
        productFormOpen ||
        checkoutOpen ||
        ordersOpen,
    )
  }, [
    cartOpen,
    favoritesOpen,
    modalProduct,
    authModalOpen,
    productFormOpen,
    checkoutOpen,
    ordersOpen,
  ])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Toolbar />
        <ProductGrid />
      </main>
      <Footer />
      <ProductModal />
      <CartDrawer />
      <FavoritesPanel />
      <AuthModal />
      <ProductFormModal />
      <CheckoutModal />
      <OrdersPanel />
      <Toast />
    </>
  )
}
