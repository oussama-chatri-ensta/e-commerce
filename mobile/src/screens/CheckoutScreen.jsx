import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { createOrder } from '../api/client'
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../theme/constants'
import { fonts } from '../theme/colors'
import formatDzd from '../utils/formatDzd'

export default function CheckoutScreen({ navigation }) {
  const { theme, token, user, cart, subtotal, clearCart, showToast } = useApp()
  const insets = useSafeAreaInsets()

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: '',
    wilaya: '',
    city: '',
    address: '',
    notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const delivery =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
  const total = subtotal + delivery

  useEffect(() => {
    if (!user?.name) return
    setForm((current) =>
      current.fullName ? current : { ...current, fullName: user.name },
    )
  }, [user?.name])

  const change = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const submit = async () => {
    setError('')

    if (!token) {
      navigation.navigate('Login', { redirect: 'Checkout' })
      return
    }

    if (cart.length === 0) {
      setError('Your cart is empty')
      return
    }

    if (!form.fullName.trim() || !form.phone.trim() || !form.wilaya.trim()) {
      setError('Name, phone and wilaya are required')
      return
    }

    if (!form.city.trim() || form.address.trim().length < 5) {
      setError('Please enter the city and a complete address')
      return
    }

    setLoading(true)

    try {
      const items = cart.map((item) => ({
        productId: item.id || item._id,
        qty: item.qty,
      }))
      await createOrder(items, form, token)
      clearCart()
      showToast('Order placed — the seller will contact you soon.')
      navigation.replace('Orders')
    } catch (err) {
      setError(err.message || 'Could not place the order')
    } finally {
      setLoading(false)
    }
  }

  const field = (label, key, placeholder, options = {}) => (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.inkSoft }]}>{label}</Text>
      <TextInput
        value={form[key]}
        onChangeText={change(key)}
        placeholder={placeholder}
        placeholderTextColor={theme.inkMute}
        style={[
          styles.input,
          {
            backgroundColor: theme.surface,
            borderColor: theme.line,
            color: theme.ink,
            minHeight: options.multiline ? 74 : 44,
          },
        ]}
        multiline={options.multiline}
        keyboardType={options.phone ? 'phone-pad' : 'default'}
        maxLength={options.maxLength}
      />
    </View>
  )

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
        <Text style={[styles.headerTitle, { color: theme.ink }]}>Checkout</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <View style={[styles.iconBadge, { backgroundColor: theme.chip }]}>
              <Ionicons name="location-outline" size={20} color={theme.accent} />
            </View>
            <Text style={[styles.title, { color: theme.ink }]}>Delivery details</Text>
            <Text style={[styles.subtitle, { color: theme.inkSoft }]}>
              The seller needs your phone number and address to deliver the order.
              Payment is cash on delivery.
            </Text>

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

            {field('Full name', 'fullName', 'e.g. Oussama Chatri')}
            {field('Phone number', 'phone', 'e.g. 0550 12 34 56', {
              phone: true,
            })}
            {field('Wilaya', 'wilaya', 'e.g. Alger')}
            {field('City / commune', 'city', 'e.g. Bab Ezzouar')}
            {field('Delivery address', 'address', 'Street, building, floor…', {
              multiline: true,
              maxLength: 300,
            })}
            {field('Notes (optional)', 'notes', 'Delivery instructions or landmark', {
              multiline: true,
              maxLength: 500,
            })}
          </View>

          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.inkSoft }]}>
                Subtotal
              </Text>
              <Text style={[styles.summaryValue, { color: theme.ink }]}>
                {formatDzd(subtotal)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.inkSoft }]}>
                Delivery
              </Text>
              <Text style={[styles.summaryValue, { color: theme.ink }]}>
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
            onPress={submit}
            disabled={loading}
            style={({ pressed }) => [
              styles.submit,
              {
                backgroundColor: theme.accent,
                opacity: loading ? 0.6 : pressed ? 0.85 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color={theme.accentInk} />
            ) : (
              <>
                <Ionicons name="cash-outline" size={17} color={theme.accentInk} />
                <Text style={[styles.submitText, { color: theme.accentInk }]}>
                  Place order — cash on delivery
                </Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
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
  headerSpacer: {
    width: 36,
    height: 36,
  },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  content: {
    padding: 14,
    paddingBottom: 30,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 12,
    fontFamily: fonts.display,
    fontSize: 21,
  },
  subtitle: {
    marginTop: 5,
    marginBottom: 14,
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  field: {
    marginBottom: 10,
    gap: 5,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 13.5,
    textAlignVertical: 'top',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  summaryLabel: {
    fontFamily: fonts.body,
    fontSize: 12.5,
  },
  summaryValue: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  totalRow: {
    marginTop: 4,
    paddingTop: 9,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  totalValue: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  submit: {
    height: 46,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  submitText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
  },
})
