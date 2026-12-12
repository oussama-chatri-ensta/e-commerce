import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { fonts } from '../theme/colors'

export function LoadingView({ label = 'Loading products from database…' }) {
  const { theme } = useApp()

  return (
    <View style={styles.wrap}>
      <ActivityIndicator size="large" color={theme.accent} />
      <Text style={[styles.text, { color: theme.inkSoft }]}>{label}</Text>
    </View>
  )
}

export function ErrorView({ message, onRetry }) {
  const { theme } = useApp()

  return (
    <View style={styles.wrap}>
      <Ionicons name="cloud-offline-outline" size={40} color={theme.danger} />
      <Text style={[styles.text, { color: theme.danger }]}>
        Could not load products: {message}
      </Text>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [
            styles.button,
            { borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="refresh" size={15} color={theme.ink} />
          <Text style={[styles.buttonText, { color: theme.ink }]}>Retry</Text>
        </Pressable>
      )}
    </View>
  )
}

export function EmptyView({ icon = 'search-outline', title, subtitle, actionLabel, onAction }) {
  const { theme } = useApp()

  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={42} color={theme.inkMute} />
      <Text style={[styles.title, { color: theme.ink }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.text, { color: theme.inkSoft }]}>{subtitle}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [
            styles.button,
            { borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.buttonText, { color: theme.ink }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 32,
    minHeight: 280,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 18,
    textAlign: 'center',
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  button: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  buttonText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
})
