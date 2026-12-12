import { useCallback, useState } from 'react'
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { deleteProduct, getProduct } from '../api/client'
import { canManageProduct, normalizeProduct } from '../utils/products'
import { FREE_DELIVERY_THRESHOLD } from '../theme/constants'
import { fonts } from '../theme/colors'
import formatDzd from '../utils/formatDzd'
import Rating from '../components/Rating'
import QtyPicker from '../components/QtyPicker'

export default function ProductDetailsScreen({ route, navigation }) {
  // Show the product from the list first, then refresh it from the API.
  const [product, setProduct] = useState(route.params.product)
  const productId = product.id || product._id
  const {
    theme,
    token,
    user,
    cart,
    cartCount,
    addToCart,
    isFavorite,
    toggleFavorite,
    showToast,
  } = useApp()
  const insets = useSafeAreaInsets()
  const [qty, setQty] = useState(1)

  useFocusEffect(
    useCallback(() => {
      let active = true

      getProduct(productId)
        .then((data) => {
          if (active) setProduct(normalizeProduct(data))
        })
        .catch(() => {
          // Keep the product from the list if the refresh fails.
        })

      return () => {
        active = false
      }
    }, [productId]),
  )

  const saved = isFavorite(product.id)
  const canManage = token && canManageProduct(user, product)
  const soldOut = product.stock === 0
  const inCart = cart.find((item) => item.id === product.id)?.qty || 0

  const handleAdd = () => {
    addToCart(product, qty)
    showToast(
      qty > 1
        ? `${qty} × ${product.title} added to cart`
        : `${product.title} added to cart`,
    )
    navigation.popTo('Main', { screen: 'Cart' })
  }

  const handleFavorite = () => {
    toggleFavorite(product)
    showToast(
      saved
        ? `${product.title} removed from favourites`
        : `${product.title} saved to favourites`,
      saved ? 'info' : 'success',
    )
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete product',
      `Remove "${product.title}" from the database?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.id, token)
              showToast(`"${product.title}" deleted`, 'info')
              navigation.goBack()
            } catch (err) {
              showToast(err.message || 'Could not delete product', 'info')
            }
          },
        },
      ],
    )
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.iconButton, { backgroundColor: theme.surface, borderColor: theme.line }]}
        >
          <Ionicons name="arrow-back" size={19} color={theme.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.ink }]}>Product details</Text>
        <Pressable
          onPress={() => navigation.popTo('Main', { screen: 'Cart' })}
          style={[styles.iconButton, { backgroundColor: theme.surface, borderColor: theme.line }]}
        >
          <Ionicons name="bag-outline" size={18} color={theme.inkSoft} />
          {cartCount > 0 && (
            <View style={[styles.badge, { backgroundColor: theme.accent }]}>
              <Text style={[styles.badgeText, { color: theme.accentInk }]}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.media,
            { backgroundColor: theme.sunk, borderColor: theme.line },
          ]}
        >
          <Image
            source={{ uri: product.thumbnail }}
            style={styles.image}
            resizeMode="contain"
          />
          {soldOut && (
            <View
              style={[
                styles.flag,
                { backgroundColor: theme.surface, borderColor: theme.line },
              ]}
            >
              <Text style={[styles.flagText, { color: theme.inkMute }]}>Sold out</Text>
            </View>
          )}
          <Pressable
            onPress={handleFavorite}
            style={[
              styles.heart,
              {
                backgroundColor: theme.surface,
                borderColor: saved ? '#e0315b' : theme.line,
              },
            ]}
          >
            <Ionicons
              name={saved ? 'heart' : 'heart-outline'}
              size={20}
              color={saved ? '#e0315b' : theme.inkSoft}
            />
          </Pressable>
        </View>

        <Text style={[styles.category, { color: theme.inkMute }]}>
          {product.sub || product.category}
        </Text>
        <Text style={[styles.title, { color: theme.ink }]}>{product.title}</Text>
        <Rating rating={product.rating} reviews={product.reviews} size={13} />

        <Text style={[styles.price, { color: theme.ink }]}>
          {formatDzd(product.price)}
        </Text>

        <Text style={[styles.description, { color: theme.inkSoft }]}>
          {product.description}
        </Text>

        <Text
          style={[
            styles.stock,
            { color: soldOut ? theme.danger : product.stock < 5 ? theme.star : theme.ok },
          ]}
        >
          {soldOut
            ? 'Currently sold out — come back soon.'
            : product.stock < 5
              ? `Hurry, only ${product.stock} left in stock.`
              : `In stock — ${product.stock} available.`}
        </Text>

        <View style={styles.actions}>
          <QtyPicker
            qty={qty}
            onDecrease={() => setQty((current) => Math.max(1, current - 1))}
            onIncrease={() => setQty((current) => Math.min(product.stock || 1, current + 1))}
            max={product.stock || 1}
          />
          <Pressable
            onPress={handleAdd}
            disabled={soldOut}
            style={({ pressed }) => [
              styles.addButton,
              {
                backgroundColor: theme.accent,
                opacity: soldOut ? 0.45 : pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons name="bag-add-outline" size={17} color={theme.accentInk} />
            <Text style={[styles.addText, { color: theme.accentInk }]}>
              Add to cart
            </Text>
          </Pressable>
        </View>

        {inCart > 0 && (
          <Text style={[styles.inCart, { color: theme.inkMute }]}>
            {inCart} × already in your cart.
          </Text>
        )}

        {canManage && (
          <View style={[styles.adminRow, { borderTopColor: theme.line }]}>
            <Pressable
              onPress={() => navigation.navigate('ProductForm', { product })}
              style={[styles.adminButton, { borderColor: theme.line }]}
            >
              <Ionicons name="create-outline" size={15} color={theme.inkSoft} />
              <Text style={[styles.adminText, { color: theme.inkSoft }]}>Edit</Text>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={[styles.adminButton, { borderColor: theme.danger }]}
            >
              <Ionicons name="trash-outline" size={15} color={theme.danger} />
              <Text style={[styles.adminText, { color: theme.danger }]}>Delete</Text>
            </Pressable>
          </View>
        )}

        <Text style={[styles.note, { color: theme.inkMute, borderTopColor: theme.line }]}>
          Free delivery from {formatDzd(FREE_DELIVERY_THRESHOLD)} · paid on receipt ·
          7-day returns.
        </Text>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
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
  content: {
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  media: {
    aspectRatio: 1.15,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  flag: {
    position: 'absolute',
    top: 12,
    left: 12,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  flagText: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
  },
  heart: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 38,
    height: 38,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  category: {
    marginTop: 16,
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 5,
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 29,
  },
  price: {
    marginTop: 12,
    fontFamily: fonts.displayBold,
    fontSize: 26,
  },
  description: {
    marginTop: 12,
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 21,
  },
  stock: {
    marginTop: 12,
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  actions: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addButton: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  addText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
  },
  inCart: {
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 11.5,
  },
  adminRow: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
  },
  adminButton: {
    flex: 1,
    height: 38,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  adminText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  note: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
  },
})
