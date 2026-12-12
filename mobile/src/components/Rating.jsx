import { StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { fonts } from '../theme/colors'

export default function Rating({ rating = 4.2, reviews = 0, size = 12 }) {
  const { theme } = useApp()
  const rounded = Math.round(rating)
  const emptyColor = theme.mode === 'dark' ? '#4a4850' : '#c9c4b6'

  return (
    <View style={styles.row}>
      <View style={styles.stars}>
        {[0, 1, 2, 3, 4].map((index) => (
          <Ionicons
            key={index}
            name={index < rounded ? 'star' : 'star-outline'}
            size={size}
            color={index < rounded ? theme.star : emptyColor}
          />
        ))}
      </View>
      <Text style={[styles.score, { color: theme.inkSoft }]}>
        {Number(rating).toFixed(1)}
      </Text>
      <Text style={[styles.count, { color: theme.inkMute }]}>({reviews})</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stars: {
    flexDirection: 'row',
    gap: 1,
  },
  score: {
    fontFamily: fonts.semibold,
    fontSize: 11,
  },
  count: {
    fontFamily: fonts.body,
    fontSize: 10.5,
  },
})
