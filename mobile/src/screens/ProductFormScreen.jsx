import { useState } from 'react'
import {
  ActivityIndicator,
  Image,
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
import { createProduct, updateProduct } from '../api/client'
import { CATEGORIES } from '../theme/constants'
import { fonts } from '../theme/colors'
import { canManageProduct } from '../utils/products'
import { EmptyView } from '../components/StateView'

export default function ProductFormScreen({ route, navigation }) {
  const product = route.params?.product
  const editing = Boolean(product)
  const editingId = product?.id || product?._id
  const { theme, token, user, showToast } = useApp()
  const insets = useSafeAreaInsets()

  const [name, setName] = useState(product?.name || product?.title || '')
  const [description, setDescription] = useState(product?.description || '')
  const [price, setPrice] = useState(product ? String(product.price) : '')
  const [category, setCategory] = useState(product?.category || '')
  const [imageUrl, setImageUrl] = useState(
    product?.imageUrl || product?.thumbnail || '',
  )
  const [stock, setStock] = useState(product ? String(product.stock) : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const validate = () => {
    if (!name.trim()) return 'Product name is required'
    if (!description.trim()) return 'Description is required'
    if (!price.trim() || Number.isNaN(Number(price))) return 'Enter a valid price'
    if (!category) return 'Please choose a category'
    if (!imageUrl.trim()) return 'Image URL is required'
    if (!stock.trim() || !Number.isInteger(Number(stock))) {
      return 'Stock must be a whole number'
    }
    if (Number(price) < 0 || Number(stock) < 0) {
      return 'Price and stock cannot be negative'
    }
    return ''
  }

  const submit = async () => {
    const message = validate()
    if (message) {
      setError(message)
      return
    }

    setError('')
    setSaving(true)

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      imageUrl: imageUrl.trim(),
      stock: Number(stock),
    }

    try {
      if (editing) {
        await updateProduct(editingId, payload, token)
        showToast('Product updated successfully')
      } else {
        await createProduct(payload, token)
        showToast('Product added to the catalogue')
      }

      navigation.popTo('Main', { screen: 'Shop' })
    } catch (err) {
      setError(err.message || 'Could not save the product')
    } finally {
      setSaving(false)
    }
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
          {editing ? 'Edit product' : 'Sell an item'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {!token ? (
        <EmptyView
          icon="lock-closed-outline"
          title="Sign in required"
          subtitle="You need a valid JWT token to create or edit products."
          actionLabel="Go to sign in"
          onAction={() => navigation.replace('Login', { mode: 'login' })}
        />
      ) : editing && !canManageProduct(user, product) ? (
        <EmptyView
          icon="lock-closed-outline"
          title="Not your product"
          subtitle="You can only edit products that you published."
          actionLabel="Go back"
          onAction={() => navigation.goBack()}
        />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.line },
              ]}
            >
              <View style={styles.intro}>
                <View style={[styles.introIcon, { backgroundColor: theme.chip }]}>
                  <Ionicons name="cube-outline" size={18} color={theme.accent} />
                </View>
                <Text style={[styles.introText, { color: theme.inkSoft }]}>
                  {editing
                    ? 'Update the fields and save your changes to MongoDB.'
                    : 'Fill in the details to publish a new product in the catalogue.'}
                </Text>
              </View>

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

              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.inkSoft }]}>Product name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Hand Blender"
                  placeholderTextColor={theme.inkMute}
                  style={[
                    styles.input,
                    { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink },
                  ]}
                />
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.inkSoft }]}>Description</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="What should buyers know about this product?"
                  placeholderTextColor={theme.inkMute}
                  multiline
                  textAlignVertical="top"
                  style={[
                    styles.input,
                    styles.textarea,
                    { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink },
                  ]}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.field, styles.half]}>
                  <Text style={[styles.label, { color: theme.inkSoft }]}>Price (DA)</Text>
                  <TextInput
                    value={price}
                    onChangeText={setPrice}
                    placeholder="5900"
                    placeholderTextColor={theme.inkMute}
                    keyboardType="numeric"
                    style={[
                      styles.input,
                      { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink },
                    ]}
                  />
                </View>
                <View style={[styles.field, styles.half]}>
                  <Text style={[styles.label, { color: theme.inkSoft }]}>Stock</Text>
                  <TextInput
                    value={stock}
                    onChangeText={setStock}
                    placeholder="25"
                    placeholderTextColor={theme.inkMute}
                    keyboardType="number-pad"
                    style={[
                      styles.input,
                      { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink },
                    ]}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.inkSoft }]}>Category</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chips}
                >
                  {CATEGORIES.map((item) => {
                    const active = category === item
                    return (
                      <Pressable
                        key={item}
                        onPress={() => setCategory(item)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: active ? theme.ink : theme.bg,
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
                          {item}
                        </Text>
                      </Pressable>
                    )
                  })}
                </ScrollView>
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.inkSoft }]}>Image URL</Text>
                <TextInput
                  value={imageUrl}
                  onChangeText={setImageUrl}
                  placeholder="https://…/photo.webp"
                  placeholderTextColor={theme.inkMute}
                  autoCapitalize="none"
                  keyboardType="url"
                  style={[
                    styles.input,
                    { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink },
                  ]}
                />
              </View>

              {imageUrl.startsWith('http') && (
                <View
                  style={[
                    styles.preview,
                    { backgroundColor: theme.sunk, borderColor: theme.line },
                  ]}
                >
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.previewImage}
                    resizeMode="contain"
                  />
                </View>
              )}

              <Pressable
                onPress={submit}
                disabled={saving}
                style={({ pressed }) => [
                  styles.save,
                  {
                    backgroundColor: theme.accent,
                    opacity: saving ? 0.6 : pressed ? 0.85 : 1,
                  },
                ]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={theme.accentInk} />
                ) : (
                  <>
                    <Ionicons
                      name={editing ? 'save-outline' : 'add-circle-outline'}
                      size={17}
                      color={theme.accentInk}
                    />
                    <Text style={[styles.saveText, { color: theme.accentInk }]}>
                      {editing ? 'Save changes' : 'Add product'}
                    </Text>
                  </>
                )}
              </Pressable>

              <View style={[styles.tokenNote, { borderTopColor: theme.line }]}>
                <Ionicons name="shield-checkmark-outline" size={13} color={theme.inkMute} />
                <Text style={[styles.tokenText, { color: theme.inkMute }]}>
                  Sent with your JWT token in the Authorization header.
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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
  content: {
    padding: 14,
    paddingBottom: 30,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  introIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
  },
  field: {
    marginBottom: 11,
    gap: 5,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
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
    fontSize: 13,
  },
  textarea: {
    minHeight: 88,
  },
  chips: {
    gap: 6,
    paddingVertical: 2,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  preview: {
    height: 120,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
    padding: 8,
  },
  previewImage: {
    width: '100%',
    height: '100%',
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
  save: {
    marginTop: 4,
    height: 44,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  saveText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
  },
  tokenNote: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tokenText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 10,
  },
})
