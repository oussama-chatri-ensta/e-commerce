import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { fonts } from '../theme/colors'

export default function Toast() {
  const { toast, theme } = useApp()
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: toast ? 1 : 0,
      duration: 160,
      useNativeDriver: true,
    }).start()
  }, [toast, opacity])

  if (!toast) return null

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          opacity,
          transform: [
            {
              translateY: opacity.interpolate({
                inputRange: [0, 1],
                outputRange: [10, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Animated.View style={[styles.toast, { backgroundColor: theme.ink }]}>
        <Ionicons
          name={toast.type === 'info' ? 'information-circle' : 'checkmark-circle'}
          size={18}
          color={toast.type === 'info' ? theme.inkMute : theme.ok}
        />
        <Text style={[styles.text, { color: theme.bg }]} numberOfLines={2}>
          {toast.message}
        </Text>
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 92,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
  },
  text: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
})
