import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { fonts } from '../theme/colors'
import ProductCard from '../components/ProductCard'
import { EmptyView } from '../components/StateView'

export default function SavedScreen({ navigation }) {
  const { theme, favorites, addToCart, toggleFavorite, showToast } = useApp()
  const insets = useSafeAreaInsets()

  const handleAdd = (product) => {
    addToCart(product)
    showToast(`${product.title} added to your cart`)
  }

  const handleRemove = (product) => {
    toggleFavorite(product)
    showToast(`${product.title} removed from favourites`, 'info')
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
        <Text style={[styles.headerTitle, { color: theme.ink }]}>
          Saved items <Text style={[styles.count, { color: theme.inkMute }]}>({favorites.length})</Text>
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {favorites.length === 0 ? (
        <EmptyView
          icon="heart-outline"
          title="No saved items yet"
          subtitle="Tap the heart on a product to keep it here for later."
          actionLabel="Browse the souq"
          onAction={() => navigation.popTo('Main', { screen: 'Shop' })}
        />
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              saved
              onPress={() =>
                navigation.navigate('ProductDetails', { product: item })
              }
              onAdd={() => handleAdd(item)}
              onToggleSave={() => handleRemove(item)}
            />
          )}
          columnWrapperStyle={styles.column}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  headerSpacer: {
    width: 36,
    height: 36,
  },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  count: {
    fontFamily: fonts.body,
    fontSize: 12,
  },
  column: {
    paddingHorizontal: 14,
    gap: 11,
    marginBottom: 11,
  },
  list: {
    paddingTop: 8,
    paddingBottom: 28,
  },
})
