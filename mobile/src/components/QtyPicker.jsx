import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { fonts } from '../theme/colors'

export default function QtyPicker({ qty, onDecrease, onIncrease, min = 1, max = 99 }) {
  const { theme } = useApp()

  return (
    <View style={[styles.row, { borderColor: theme.line, backgroundColor: theme.surface }]}>
      <Pressable
        onPress={onDecrease}
        disabled={qty <= min}
        hitSlop={6}
        style={styles.button}
      >
        <Ionicons
          name="remove"
          size={15}
          color={qty <= min ? theme.inkMute : theme.inkSoft}
        />
      </Pressable>
      <Text style={[styles.qty, { color: theme.ink }]}>{qty}</Text>
      <Pressable
        onPress={onIncrease}
        disabled={qty >= max}
        hitSlop={6}
        style={styles.button}
      >
        <Ionicons
          name="add"
          size={15}
          color={qty >= max ? theme.inkMute : theme.inkSoft}
        />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 999,
  },
  button: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
})
