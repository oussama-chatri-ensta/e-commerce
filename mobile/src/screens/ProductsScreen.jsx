import { useCallback, useMemo, useRef, useState } from 'react'
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { getProducts } from '../api/client'
import { normalizeProduct } from '../utils/products'
import { CATEGORIES } from '../theme/constants'
import { fonts } from '../theme/colors'
import ProductCard from '../components/ProductCard'
import { EmptyView, ErrorView, LoadingView } from '../components/StateView'

const SORTERS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Highest rated' },
]

export default function ProductsScreen({ navigation }) {
  const { theme, token, user, cartCount, addToCart, isFavorite, toggleFavorite, showToast } =
    useApp()
  const insets = useSafeAreaInsets()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [sortOpen, setSortOpen] = useState(false)
  const loadedOnce = useRef(false)

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true)
    else if (!loadedOnce.current) setLoading(true)

    setError('')

    try {
      const data = await getProducts()
      setProducts(data.map(normalizeProduct))
    } catch (err) {
      setError(err.message || 'Could not connect to API')
    } finally {
      loadedOnce.current = true
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = products.filter((product) => {
      const inCategory = category === 'All' || product.category === category
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      return inCategory && matchesSearch
    })

    if (sort === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price)
    if (sort === 'rating') return [...filtered].sort((a, b) => b.rating - a.rating)
    return filtered
  }, [products, category, search, sort])

  const handleAdd = (product) => {
    addToCart(product)
    showToast(`${product.title} added to your cart`)
  }

  const handleToggleSave = (product) => {
    const saved = isFavorite(product.id)
    toggleFavorite(product)
    showToast(
      saved
        ? `${product.title} removed from favourites`
        : `${product.title} saved to favourites`,
      saved ? 'info' : 'success',
    )
  }

  const header = (
    <View>
      <View
        style={[
          styles.hero,
          { backgroundColor: theme.surface, borderColor: theme.line },
        ]}
      >
        <View style={[styles.heroPill, { backgroundColor: theme.chip }]}>
          <Text style={[styles.heroPillText, { color: theme.inkSoft }]}>
            Cash on delivery, all 58 wilayas
          </Text>
        </View>
        <Text style={[styles.heroTitle, { color: theme.ink }]}>
          Everything you need, one{' '}
          <Text style={{ color: theme.accent }}>souq.</Text>
        </Text>
        <Text style={[styles.heroText, { color: theme.inkSoft }]}>
          {products.length} hand-picked products across {CATEGORIES.length} departments,
          with a 7-day money-back guarantee.
        </Text>
        <View style={[styles.perks, { borderTopColor: theme.line }]}>
          <View style={styles.perk}>
            <Ionicons name="bicycle-outline" size={16} color={theme.accent} />
            <Text style={[styles.perkText, { color: theme.inkSoft }]}>48h delivery</Text>
          </View>
          <View style={styles.perk}>
            <Ionicons name="refresh-outline" size={16} color={theme.accent} />
            <Text style={[styles.perkText, { color: theme.inkSoft }]}>7-day returns</Text>
          </View>
          <View style={styles.perk}>
            <Ionicons name="shield-checkmark-outline" size={16} color={theme.accent} />
            <Text style={[styles.perkText, { color: theme.inkSoft }]}>Pay on delivery</Text>
          </View>
        </View>
      </View>

      <View style={styles.catalogHead}>
        <Text style={[styles.catalogTitle, { color: theme.ink }]}>
          Catalogue <Text style={[styles.catalogCount, { color: theme.inkMute }]}>
            — {visible.length} product{visible.length === 1 ? '' : 's'}
          </Text>
        </Text>
        <Pressable
          onPress={() => setSortOpen(true)}
          style={({ pressed }) => [
            styles.sortButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.line,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Ionicons name="swap-vertical" size={14} color={theme.inkSoft} />
          <Text style={[styles.sortText, { color: theme.inkSoft }]}>Sort</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsScroll}
      >
        {['All', ...CATEGORIES].map((chip) => {
          const active = category === chip
          return (
            <Pressable
              key={chip}
              onPress={() => setCategory(chip)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.ink : theme.surface,
                  borderColor: active ? theme.ink : theme.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? theme.bg : theme.inkSoft },
                ]}
              >
                {chip}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topRow}>
          <View style={styles.brand}>
            <View style={[styles.logoBadge, { backgroundColor: theme.chip }]}>
              <Image
                source={require('../../assets/logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={[styles.brandName, { color: theme.ink }]}>
              Souq<Text style={{ color: theme.accent }}>DZ</Text>
            </Text>
          </View>

          <View style={styles.topActions}>
            {token ? (
              <Pressable
                onPress={() => navigation.navigate('Account')}
                style={[styles.userPill, { backgroundColor: theme.chip }]}
              >
                <Ionicons name="person-outline" size={12} color={theme.inkSoft} />
                <Text
                  style={[styles.userName, { color: theme.inkSoft }]}
                  numberOfLines={1}
                >
                  {user?.name ? user.name.split(' ')[0] : 'Account'}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => navigation.navigate('Login', { mode: 'login' })}
                style={[
                  styles.signIn,
                  { backgroundColor: theme.surface, borderColor: theme.line },
                ]}
              >
                <Ionicons name="person-outline" size={12} color={theme.ink} />
                <Text style={[styles.signInText, { color: theme.ink }]}>Sign in</Text>
              </Pressable>
            )}

            <Pressable
              onPress={() => navigation.navigate('Cart')}
              style={[
                styles.iconButton,
                { backgroundColor: theme.surface, borderColor: theme.line },
              ]}
            >
              <Ionicons name="bag-outline" size={18} color={theme.inkSoft} />
              {cartCount > 0 && (
                <View style={[styles.badge, { backgroundColor: theme.accent }]}>
                  <Text style={[styles.badgeText, { color: theme.accentInk }]}>
                    {cartCount}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.surface, borderColor: theme.line },
          ]}
        >
          <Ionicons name="search" size={16} color={theme.inkMute} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search the souq…"
            placeholderTextColor={theme.inkMute}
            style={[styles.searchInput, { color: theme.ink }]}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={theme.inkMute} />
            </Pressable>
          )}
        </View>
      </View>

      {loading && products.length === 0 ? (
        <LoadingView />
      ) : error && products.length === 0 ? (
        <ErrorView message={error} onRetry={() => load()} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              saved={isFavorite(item.id)}
              onPress={() => navigation.navigate('ProductDetails', { product: item })}
              onAdd={() => handleAdd(item)}
              onToggleSave={() => handleToggleSave(item)}
            />
          )}
          columnWrapperStyle={styles.column}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyView
              icon="search-outline"
              title="No products match your filters"
              subtitle="Try another search or browse another category."
              actionLabel="Clear filters"
              onAction={() => {
                setSearch('')
                setCategory('All')
              }}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={theme.accent}
              colors={[theme.accent]}
            />
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}

      <Modal
        transparent
        visible={sortOpen}
        animationType="fade"
        onRequestClose={() => setSortOpen(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: theme.overlay }]}
          onPress={() => setSortOpen(false)}
        >
          <Pressable
            onPress={() => {}}
            style={[styles.sheet, { backgroundColor: theme.surface }]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: theme.line }]} />
            <Text style={[styles.sheetTitle, { color: theme.ink }]}>Sort products</Text>
            {SORTERS.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => {
                  setSort(option.value)
                  setSortOpen(false)
                }}
                style={[styles.sheetRow, { borderTopColor: theme.line }]}
              >
                <Text
                  style={[
                    styles.sheetText,
                    { color: sort === option.value ? theme.accent : theme.ink },
                  ]}
                >
                  {option.label}
                </Text>
                {sort === option.value && (
                  <Ionicons name="checkmark" size={18} color={theme.accent} />
                )}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 32,
    height: 32,
  },
  brandName: {
    fontFamily: fonts.displayBold,
    fontSize: 19,
    letterSpacing: -0.4,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
    maxWidth: 100,
  },
  userName: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  signIn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  signInText: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  iconButton: {
    width: 35,
    height: 35,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 999,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 9,
  },
  searchBox: {
    marginTop: 10,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  hero: {
    marginHorizontal: 14,
    marginTop: 8,
    padding: 18,
    borderWidth: 1,
    borderRadius: 18,
  },
  heroPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  heroPillText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
  },
  heroTitle: {
    marginTop: 10,
    fontFamily: fonts.displayBold,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  heroText: {
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
  },
  perks: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  perk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  perkText: {
    fontFamily: fonts.medium,
    fontSize: 10,
  },
  catalogHead: {
    marginTop: 18,
    marginHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catalogTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
  },
  catalogCount: {
    fontFamily: fonts.body,
    fontSize: 11.5,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  sortText: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  chipsScroll: {
    marginTop: 12,
  },
  chips: {
    gap: 7,
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  chipText: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  column: {
    paddingHorizontal: 14,
    gap: 11,
    marginBottom: 11,
  },
  list: {
    paddingBottom: 28,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingBottom: 30,
    paddingTop: 8,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 999,
  },
  sheetTitle: {
    marginTop: 14,
    marginBottom: 6,
    fontFamily: fonts.display,
    fontSize: 17,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingVertical: 14,
  },
  sheetText: {
    fontFamily: fonts.medium,
    fontSize: 14,
  },
})
