import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { fonts } from '../theme/colors'
import formatDzd from '../utils/formatDzd'
import QtyPicker from './QtyPicker'

export default function CartRow({ item, onPress }) {
  const { theme, setItemQty, removeFromCart, showToast } = useApp()

  const decrease = () => {
    if (item.qty === 1) {
      removeFromCart(item.id)
      showToast(`${item.title} removed from cart`, 'info')
      return
    }

    setItemQty(item.id, item.qty - 1)
  }

  const increase = () => {
    if (item.qty >= item.stock) {
      showToast(`Only ${item.stock} × ${item.title} in stock`, 'info')
      return
    }

    setItemQty(item.id, item.qty + 1)
  }

  const remove = () => {
    removeFromCart(item.id)
    showToast(`${item.title} removed from cart`, 'info')
  }

  return (
    <View style={[styles.row, { borderBottomColor: theme.line }]}>
      <Pressable onPress={onPress}>
        <View
          style={[
            styles.media,
            { backgroundColor: theme.sunk, borderColor: theme.line },
          ]}
        >
          <Image source={{ uri: item.thumbnail }} style={styles.image} resizeMode="contain" />
        </View>
      </Pressable>

      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.ink }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.unit, { color: theme.inkMute }]}>
          {formatDzd(item.price)}
        </Text>
        <QtyPicker
          qty={item.qty}
          min={1}
          max={item.stock}
          onDecrease={decrease}
          onIncrease={increase}
        />
      </View>

      <View style={styles.side}>
        <Pressable onPress={remove} hitSlop={8}>
          <Ionicons name="trash-outline" size={17} color={theme.inkMute} />
        </Pressable>
        <Text style={[styles.total, { color: theme.ink }]}>
          {formatDzd(item.price * item.qty)}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 11,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  media: {
    width: 74,
    height: 74,
    borderRadius: 12,
    borderWidth: 1,
    padding: 5,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 17,
  },
  unit: {
    fontFamily: fonts.body,
    fontSize: 11,
  },
  side: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 8,
  },
  total: {
    fontFamily: fonts.displayBold,
    fontSize: 13,
  },
})
