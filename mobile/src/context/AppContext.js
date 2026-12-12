import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getMe } from '../api/client'
import { getTheme } from '../theme/colors'

const AppContext = createContext(null)

const KEYS = {
  token: 'souqdz_token',
  user: 'souqdz_user',
  cart: 'souqdz_cart',
  favorites: 'souqdz_favorites',
  theme: 'souqdz_theme',
}

function parseJson(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState([])
  const [favorites, setFavorites] = useState([])
  const [themeMode, setThemeMode] = useState('light')
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    async function restore() {
      try {
        const entries = await AsyncStorage.multiGet(Object.values(KEYS))
        const data = Object.fromEntries(entries)
        const storedCart = parseJson(data[KEYS.cart], [])
        const storedFavorites = parseJson(data[KEYS.favorites], [])
        if (data[KEYS.token]) setToken(data[KEYS.token])
        setUser(parseJson(data[KEYS.user], null))
        setCart(Array.isArray(storedCart) ? storedCart : [])
        setFavorites(Array.isArray(storedFavorites) ? storedFavorites : [])
        if (data[KEYS.theme] === 'dark') setThemeMode('dark')
      } catch {
        // Start with an empty session when storage is unavailable.
      } finally {
        setReady(true)
      }
    }

    restore()
  }, [])

  useEffect(() => {
    if (!ready || !token) return undefined

    let active = true

    getMe(token)
      .then((profile) => {
        if (active) setUser(profile)
      })
      .catch((err) => {
        if (active && err.status === 401) {
          setToken(null)
          setUser(null)
        }
      })

    return () => {
      active = false
    }
  }, [ready, token])

  useEffect(() => {
    if (!ready) return
    AsyncStorage.setItem(KEYS.cart, JSON.stringify(cart))
  }, [ready, cart])

  useEffect(() => {
    if (!ready) return
    AsyncStorage.setItem(KEYS.favorites, JSON.stringify(favorites))
  }, [ready, favorites])

  useEffect(() => {
    if (!ready) return
    AsyncStorage.setItem(KEYS.theme, themeMode)
  }, [ready, themeMode])

  useEffect(() => {
    if (!ready) return
    if (token) AsyncStorage.setItem(KEYS.token, token)
    else AsyncStorage.removeItem(KEYS.token)
  }, [ready, token])

  useEffect(() => {
    if (!ready) return
    if (user) AsyncStorage.setItem(KEYS.user, JSON.stringify(user))
    else AsyncStorage.removeItem(KEYS.user)
  }, [ready, user])

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ message, type })
    toastTimer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const signIn = useCallback((newToken, newUser) => {
    setToken(newToken)
    setUser(newUser)
  }, [])

  const signOut = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  const addToCart = useCallback((product, qty = 1) => {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id)
      const max = product.stock || 1

      if (existing) {
        return items.map((item) =>
          item.id === product.id
            ? { ...item, ...product, qty: Math.min(item.qty + qty, max) }
            : item,
        )
      }

      return [...items, { ...product, qty: Math.min(qty, max) }]
    })
  }, [])

  const setItemQty = useCallback((id, qty) => {
    setCart((items) =>
      items.map((item) =>
        item.id === id
          ? { ...item, qty: Math.max(1, Math.min(qty, item.stock || 1)) }
          : item,
      ),
    )
  }, [])

  const removeFromCart = useCallback((id) => {
    setCart((items) => items.filter((item) => item.id !== id))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const isFavorite = useCallback(
    (id) => favorites.some((item) => item.id === id),
    [favorites],
  )

  const toggleFavorite = useCallback((product) => {
    setFavorites((items) =>
      items.some((item) => item.id === product.id)
        ? items.filter((item) => item.id !== product.id)
        : [...items, product],
    )
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeMode((mode) => (mode === 'dark' ? 'light' : 'dark'))
  }, [])

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.qty, 0),
    [cart],
  )

  const subtotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.qty, 0),
    [cart],
  )

  const value = {
    ready,
    token,
    user,
    cart,
    cartCount,
    subtotal,
    favorites,
    theme: getTheme(themeMode),
    themeMode,
    toast,
    signIn,
    signOut,
    addToCart,
    setItemQty,
    removeFromCart,
    clearCart,
    isFavorite,
    toggleFavorite,
    toggleTheme,
    showToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
