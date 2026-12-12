import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../theme/constants'
import { fonts } from '../theme/colors'
import formatDzd from '../utils/formatDzd'
import CartRow from '../components/CartRow'
import { EmptyView } from '../components/StateView'

export default function CartScreen({ navigation }) {
  const {
    theme,
    token,
    cart,
    cartCount,
    subtotal,
    clearCart,
    showToast,
  } = useApp()
  const insets = useSafeAreaInsets()

  const delivery =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
  const total = subtotal + delivery
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)

  const handleCheckout = () => {
    if (!token) {
      showToast('Sign in to place your order', 'info')
      navigation.navigate('Login', { redirect: 'Cart' })
      return
    }

    navigation.navigate('Checkout')
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={[styles.title, { color: theme.ink }]}>
            Your cart{' '}
            <Text style={[styles.count, { color: theme.inkMute }]}>
              ({cartCount} item{cartCount === 1 ? '' : 's'})
            </Text>
          </Text>
          <Text style={[styles.subtitle, { color: theme.inkMute }]}>
            Cash on delivery, all 58 wilayas
          </Text>
        </View>
        <View style={[styles.cartIcon, { backgroundColor: theme.chip }]}>
          <Ionicons name="bag-handle-outline" size={20} color={theme.accent} />
        </View>
      </View>

      {cart.length === 0 ? (
        <EmptyView
          icon="bag-outline"
          title="Your cart is empty"
          subtitle="Add a few products from the shop and they will show up here."
          actionLabel="Browse the souq"
          onAction={() => navigation.navigate('Shop')}
        />
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <CartRow
                item={item}
                onPress={() =>
                  navigation.navigate('ProductDetails', { product: item })
                }
              />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />

          <View
            style={[
              styles.summary,
              { backgroundColor: theme.surface, borderTopColor: theme.line },
            ]}
          >
            <View style={[styles.hint, { backgroundColor: theme.chip }]}>
              <Text
                style={[
                  styles.hintText,
                  { color: remaining > 0 ? theme.inkSoft : theme.ok },
                ]}
              >
                {remaining > 0
                  ? `Add ${formatDzd(remaining)} more for free delivery (${formatDzd(
                      DELIVERY_FEE,
                    )} otherwise).`
                  : 'You reached free delivery — yalla!'}
              </Text>
            </View>

            <View style={styles.rows}>
              <View style={styles.row}>
                <Text style={[styles.rowLabel, { color: theme.inkSoft }]}>Subtotal</Text>
                <Text style={[styles.rowValue, { color: theme.ink }]}>
                  {formatDzd(subtotal)}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={[styles.rowLabel, { color: theme.inkSoft }]}>Delivery</Text>
                <Text style={[styles.rowValue, { color: theme.ink }]}>
                  {delivery === 0 ? 'Free' : formatDzd(delivery)}
                </Text>
              </View>
              <View style={[styles.totalRow, { borderTopColor: theme.line }]}>
                <Text style={[styles.totalLabel, { color: theme.ink }]}>Total</Text>
                <Text style={[styles.totalValue, { color: theme.ink }]}>
                  {formatDzd(total)}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleCheckout}
              style={({ pressed }) => [
                styles.checkout,
                { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Ionicons name="cash-outline" size={17} color={theme.accentInk} />
              <Text style={[styles.checkoutText, { color: theme.accentInk }]}>
                Check out — cash on delivery
              </Text>
            </Pressable>

            <Pressable
              onPress={() => clearCart()}
              style={({ pressed }) => [
                styles.clear,
                { borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={[styles.clearText, { color: theme.inkSoft }]}>
                Clear cart
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
  },
  count: {
    fontFamily: fonts.body,
    fontSize: 12.5,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  cartIcon: {
    width: 38,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  summary: {
    borderTopWidth: 1,
    padding: 14,
    gap: 10,
  },
  hint: {
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  hintText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  rows: {
    gap: 5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontFamily: fonts.body,
    fontSize: 12.5,
  },
  rowValue: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  totalRow: {
    marginTop: 3,
    paddingTop: 7,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  totalValue: {
    fontFamily: fonts.displayBold,
    fontSize: 17,
  },
  checkout: {
    height: 43,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  checkoutText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  clear: {
    height: 38,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontFamily: fonts.medium,
    fontSize: 12,
  },
})
