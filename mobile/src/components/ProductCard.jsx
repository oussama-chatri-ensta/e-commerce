import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { fonts } from '../theme/colors'
import formatDzd from '../utils/formatDzd'
import Rating from './Rating'

export default function ProductCard({ product, saved, onPress, onAdd, onToggleSave }) {
  const { theme } = useApp()
  const soldOut = product.stock === 0
  const lowStock = product.stock > 0 && product.stock < 5

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.line,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={[styles.media, { backgroundColor: theme.sunk }]}>
        <Image
          source={{ uri: product.thumbnail }}
          style={styles.image}
          resizeMode="contain"
        />

        {soldOut ? (
          <View style={[styles.flag, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <Text style={[styles.flagText, { color: theme.inkMute }]}>Sold out</Text>
          </View>
        ) : lowStock ? (
          <View style={[styles.flag, { backgroundColor: '#f5c22b', borderColor: '#f5c22b' }]}>
            <Text style={[styles.flagText, { color: '#42300a' }]}>Low stock</Text>
          </View>
        ) : null}

        <Pressable
          onPress={onToggleSave}
          hitSlop={8}
          style={[
            styles.save,
            {
              backgroundColor: theme.surface,
              borderColor: saved ? '#e0315b' : theme.line,
            },
          ]}
        >
          <Ionicons
            name={saved ? 'heart' : 'heart-outline'}
            size={16}
            color={saved ? '#e0315b' : theme.inkSoft}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text style={[styles.sub, { color: theme.inkMute }]} numberOfLines={1}>
          {product.sub || product.category}
        </Text>
        <Text style={[styles.title, { color: theme.ink }]} numberOfLines={2}>
          {product.title}
        </Text>
        <Rating rating={product.rating} reviews={product.reviews} size={11} />

        <View style={styles.buyRow}>
          <Text style={[styles.price, { color: theme.ink }]} numberOfLines={1}>
            {formatDzd(product.price)}
          </Text>
          <Pressable
            onPress={onAdd}
            disabled={soldOut}
            style={({ pressed }) => [
              styles.add,
              {
                backgroundColor: theme.ink,
                opacity: soldOut ? 0.4 : pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons name="bag-add-outline" size={13} color={theme.bg} />
            <Text style={[styles.addText, { color: theme.bg }]}>Add</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 0.5,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  media: {
    aspectRatio: 1,
    padding: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  flag: {
    position: 'absolute',
    top: 8,
    left: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  flagText: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
  },
  save: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 31,
    height: 31,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 11,
    gap: 3,
  },
  sub: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  title: {
    minHeight: 34,
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 17,
  },
  buyRow: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  price: {
    flexShrink: 1,
    fontFamily: fonts.displayBold,
    fontSize: 13,
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addText: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
  },
})
