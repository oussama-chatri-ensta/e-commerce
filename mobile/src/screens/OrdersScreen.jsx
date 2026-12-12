import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import {
  getMyOrders,
  getSellerOrders,
  updateOrderStatus,
} from '../api/client'
import { fonts } from '../theme/colors'
import formatDzd from '../utils/formatDzd'
import { EmptyView } from '../components/StateView'

const NEXT_ACTIONS = {
  pending: [
    { status: 'confirmed', label: 'Confirm', icon: 'checkmark-circle-outline' },
    { status: 'cancelled', label: 'Cancel', icon: 'close-circle-outline' },
  ],
  confirmed: [
    { status: 'shipped', label: 'Shipped', icon: 'car-outline' },
    { status: 'cancelled', label: 'Cancel', icon: 'close-circle-outline' },
  ],
  shipped: [
    { status: 'delivered', label: 'Delivered', icon: 'checkmark-done-outline' },
  ],
  delivered: [],
  cancelled: [],
}

function statusLabel(status) {
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function OrdersScreen({ navigation }) {
  const { theme, token, user, showToast } = useApp()
  const insets = useSafeAreaInsets()

  const [tab, setTab] = useState('purchases')
  const [purchases, setPurchases] = useState([])
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const load = useCallback(
    async (quiet = false) => {
      if (!token) {
        setLoading(false)
        return
      }

      if (quiet) setRefreshing(true)
      else setLoading(true)

      setError('')

      try {
        const [mine, sold] = await Promise.all([
          getMyOrders(token),
          getSellerOrders(token),
        ])
        setPurchases(Array.isArray(mine) ? mine : [])
        setSales(Array.isArray(sold) ? sold : [])
      } catch (err) {
        setError(err.message || 'Could not load orders')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [token],
  )

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  const changeStatus = (order, status) => {
    Alert.alert(
      'Update order',
      `Change order #${String(order._id).slice(-6).toUpperCase()} to ${status}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setUpdatingId(order._id)

            try {
              await updateOrderStatus(order._id, status, token)
              const apply = (items) =>
                items.map((item) =>
                  item._id === order._id ? { ...item, status } : item,
                )
              setPurchases(apply)
              setSales(apply)
              showToast(`Order is now ${status}`)
            } catch (err) {
              setError(err.message || 'Could not update the order')
            } finally {
              setUpdatingId('')
            }
          },
        },
      ],
    )
  }

  const orders = tab === 'sales' ? sales : purchases
  const isSales = tab === 'sales'

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[
            styles.iconButton,
            { backgroundColor: theme.surface, borderColor: theme.line },
          ]}
        >
          <Ionicons name="arrow-back" size={19} color={theme.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.ink }]}>Orders</Text>
        <Pressable
          onPress={() => load()}
          style={[
            styles.iconButton,
            { backgroundColor: theme.surface, borderColor: theme.line },
          ]}
        >
          <Ionicons name="refresh-outline" size={19} color={theme.ink} />
        </Pressable>
      </View>

      <View style={[styles.tabs, { borderBottomColor: theme.line }]}>
        {[
          ['purchases', 'My purchases', purchases.length],
          ['sales', user?.role === 'admin' ? 'All sales' : 'Requests', sales.length],
        ].map(([key, label, count]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[
              styles.tab,
              {
                backgroundColor: tab === key ? theme.chip : 'transparent',
                borderColor: tab === key ? theme.line : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: tab === key ? theme.ink : theme.inkMute },
              ]}
            >
              {label}
            </Text>
            <View style={[styles.tabCount, { backgroundColor: theme.surface }]}>
              <Text style={[styles.tabCountText, { color: theme.inkMute }]}>
                {count}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      {!token ? (
        <EmptyView
          icon="lock-closed-outline"
          title="Sign in to see orders"
          subtitle="Your purchases and the requests for your products are protected by your account."
          actionLabel="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[styles.centerText, { color: theme.inkMute }]}>
            Loading orders…
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={theme.accent}
            />
          }
        >
          {error ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: theme.mode === 'dark' ? '#450a0a' : '#fee2e2',
                  borderColor: theme.mode === 'dark' ? '#7f1d1d' : '#f87171',
                },
              ]}
            >
              <Text
                style={[
                  styles.errorText,
                  { color: theme.mode === 'dark' ? '#fca5a5' : '#991b1b' },
                ]}
              >
                {error}
              </Text>
            </View>
          ) : null}

          {orders.length === 0 ? (
            <EmptyView
              icon="cube-outline"
              title={isSales ? 'No requests yet' : 'No orders yet'}
              subtitle={
                isSales
                  ? 'When someone buys a product you published, the request and delivery details appear here.'
                  : 'Place an order from your cart and it will appear here.'
              }
              actionLabel="Refresh"
              onAction={() => load(true)}
            />
          ) : (
            orders.map((order) => {
              const actions = isSales ? NEXT_ACTIONS[order.status] || [] : []
              const busy = updatingId === order._id

              return (
                <View
                  key={order._id}
                  style={[
                    styles.card,
                    { backgroundColor: theme.surface, borderColor: theme.line },
                  ]}
                >
                  <View style={styles.cardHead}>
                    <View>
                      <Text style={[styles.orderId, { color: theme.ink }]}>
                        Order #{String(order._id).slice(-6).toUpperCase()}
                      </Text>
                      <Text style={[styles.date, { color: theme.inkMute }]}>
                        {formatDate(order.createdAt)}
                      </Text>
                    </View>
                    <View style={[styles.status, { backgroundColor: theme.chip }]}>
                      <Text style={[styles.statusText, { color: theme.accent }]}>
                        {statusLabel(order.status)}
                      </Text>
                    </View>
                  </View>

                  {isSales ? (
                    <View style={[styles.contact, { backgroundColor: theme.bg }]}>
                      <Text style={[styles.contactName, { color: theme.ink }]}>
                        {order.buyerName}
                      </Text>
                      <Text style={[styles.contactLine, { color: theme.inkSoft }]}>
                        {order.buyerEmail}
                      </Text>
                      <View style={styles.phoneRow}>
                        <Ionicons name="call-outline" size={13} color={theme.accent} />
                        <Text style={[styles.phone, { color: theme.accent }]}>
                          {order.delivery?.phone}
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <Text style={[styles.seller, { color: theme.inkSoft }]}>
                      {order.seller?.name
                        ? `Sold by ${order.seller.name}`
                        : 'Sold by a SouqDZ seller'}
                    </Text>
                  )}

                  <View style={[styles.items, { borderColor: theme.line }]}>
                    {order.items?.map((item, index) => (
                      <View key={`${item.product}-${index}`} style={styles.itemRow}>
                        <Text
                          style={[styles.itemName, { color: theme.inkSoft }]}
                          numberOfLines={1}
                        >
                          {item.qty} × {item.name}
                        </Text>
                        <Text style={[styles.itemPrice, { color: theme.ink }]}>
                          {formatDzd(item.price * item.qty)}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={[styles.delivery, { backgroundColor: theme.bg }]}>
                    <Text style={[styles.deliveryTitle, { color: theme.ink }]}>
                      <Ionicons name="location-outline" size={12} color={theme.accent} />{' '}
                      Deliver to {order.delivery?.fullName}
                    </Text>
                    <Text style={[styles.deliveryLine, { color: theme.inkSoft }]}>
                      {order.delivery?.address}, {order.delivery?.city}
                    </Text>
                    <Text style={[styles.deliveryLine, { color: theme.inkSoft }]}>
                      {order.delivery?.wilaya}
                    </Text>
                    {order.delivery?.notes ? (
                      <Text style={[styles.note, { color: theme.inkMute }]}>
                        Note: {order.delivery.notes}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.cardFoot}>
                    <View>
                      <Text style={[styles.totalLabel, { color: theme.inkMute }]}>
                        Total
                      </Text>
                      <Text style={[styles.total, { color: theme.ink }]}>
                        {formatDzd(order.total)}
                      </Text>
                    </View>

                    {actions.length > 0 ? (
                      <View style={styles.actions}>
                        {actions.map((action) => (
                          <Pressable
                            key={action.status}
                            disabled={busy}
                            onPress={() => changeStatus(order, action.status)}
                            style={({ pressed }) => [
                              styles.action,
                              {
                                backgroundColor:
                                  action.status === 'cancelled'
                                    ? 'transparent'
                                    : theme.accent,
                                borderColor:
                                  action.status === 'cancelled'
                                    ? theme.line
                                    : theme.accent,
                                opacity: busy ? 0.5 : pressed ? 0.8 : 1,
                              },
                            ]}
                          >
                            <Ionicons
                              name={action.icon}
                              size={13}
                              color={
                                action.status === 'cancelled'
                                  ? theme.inkSoft
                                  : theme.accentInk
                              }
                            />
                            <Text
                              style={[
                                styles.actionText,
                                {
                                  color:
                                    action.status === 'cancelled'
                                      ? theme.inkSoft
                                      : theme.accentInk,
                                },
                              ]}
                            >
                              {action.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                  </View>
                </View>
              )
            })
          )}
        </ScrollView>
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
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  tabs: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    height: 38,
    borderWidth: 1,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  tabCount: {
    minWidth: 20,
    height: 20,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  tabCountText: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  centerText: {
    fontFamily: fonts.body,
    fontSize: 12,
  },
  content: {
    padding: 14,
    paddingBottom: 30,
    gap: 12,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  orderId: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
  },
  date: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 10.5,
  },
  status: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  contact: {
    borderRadius: 12,
    padding: 10,
    gap: 2,
  },
  contactName: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  contactLine: {
    fontFamily: fonts.body,
    fontSize: 11,
  },
  phoneRow: {
    marginTop: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  phone: {
    fontFamily: fonts.bold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  seller: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  items: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 8,
    gap: 5,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemName: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11.5,
  },
  itemPrice: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
  },
  delivery: {
    borderRadius: 12,
    padding: 10,
    gap: 2,
  },
  deliveryTitle: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
  },
  deliveryLine: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
  },
  note: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 10.5,
    fontStyle: 'italic',
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  totalLabel: {
    fontFamily: fonts.body,
    fontSize: 10,
  },
  total: {
    fontFamily: fonts.displayBold,
    fontSize: 17,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  action: {
    height: 32,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
  },
})
