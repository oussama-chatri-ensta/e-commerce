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
import { loginRequest, registerRequest } from '../api/client'
import { fonts } from '../theme/colors'

export default function LoginScreen({ route, navigation }) {
  const { theme, signIn, showToast } = useApp()
  const insets = useSafeAreaInsets()
  const [mode, setMode] = useState(route.params?.mode === 'register' ? 'register' : 'login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setError('')

    if (!email.trim() || !password) {
      setError('Email and password are required')
      return
    }

    if (mode === 'register' && !name.trim()) {
      setError('Please write your full name')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      if (mode === 'login') {
        const data = await loginRequest(email.trim(), password)
        const user = data.user || {
          name: email.split('@')[0],
          email: email.trim(),
          role: 'user',
        }
        signIn(data.token, user)
        showToast(`Welcome back, ${user.name.split(' ')[0]}!`)
      } else {
        const registered = await registerRequest(name.trim(), email.trim(), password)
        const data = registered.token
          ? registered
          : await loginRequest(email.trim(), password)
        const user = data.user || {
          name: name.trim(),
          email: email.trim(),
          role: 'user',
        }
        signIn(data.token, user)
        showToast(`Account created! Welcome, ${user.name.split(' ')[0]}`)
      }

      const redirect = route.params?.redirect

      if (redirect === 'Checkout') {
        navigation.popTo('Checkout')
      } else {
        navigation.popTo('Main', { screen: redirect || 'Account' })
      }
    } catch (err) {
      setError(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login')
    setError('')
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
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </Text>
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
            <View style={[styles.logoBadge, { backgroundColor: theme.chip }]}>
              <Image
                source={require('../../assets/logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={[styles.title, { color: theme.ink }]}>
              {mode === 'login' ? 'Welcome back' : 'Join SouqDZ'}
            </Text>
            <Text style={[styles.subtitle, { color: theme.inkSoft }]}>
              {mode === 'login'
                ? 'Sign in to manage the catalogue and your orders.'
                : 'Register to add products and keep your cart in sync.'}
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

            {mode === 'register' && (
              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.inkSoft }]}>Full name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Oussama Chatri"
                  placeholderTextColor={theme.inkMute}
                  autoCapitalize="words"
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.line,
                      color: theme.ink,
                    },
                  ]}
                />
              </View>
            )}

            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.inkSoft }]}>Email address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="name@example.com"
                placeholderTextColor={theme.inkMute}
                autoCapitalize="none"
                keyboardType="email-address"
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.bg,
                    borderColor: theme.line,
                    color: theme.ink,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.inkSoft }]}>Password</Text>
              <View
                style={[
                  styles.passwordBox,
                  { backgroundColor: theme.bg, borderColor: theme.line },
                ]}
              >
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={theme.inkMute}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={[styles.passwordInput, { color: theme.ink }]}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={theme.inkMute}
                  />
                </Pressable>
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
                <Text style={[styles.submitText, { color: theme.accentInk }]}>
                  {mode === 'login' ? 'Sign in' : 'Register'}
                </Text>
              )}
            </Pressable>

            <View style={[styles.footer, { borderTopColor: theme.line }]}>
              <Text style={[styles.footerText, { color: theme.inkSoft }]}>
                {mode === 'login' ? "Don't have an account?" : 'Already registered?'}
              </Text>
              <Pressable onPress={switchMode} hitSlop={6}>
                <Text style={[styles.footerLink, { color: theme.accent }]}>
                  {mode === 'login' ? 'Register here' : 'Sign in'}
                </Text>
              </Pressable>
            </View>
          </View>

          <Text style={[styles.note, { color: theme.inkMute }]}>
            Your session is protected with a JWT token stored on the device.
          </Text>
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
    borderRadius: 20,
    padding: 20,
  },
  logoBadge: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 42,
    height: 42,
  },
  title: {
    marginTop: 14,
    fontFamily: fonts.display,
    fontSize: 23,
  },
  subtitle: {
    marginTop: 5,
    marginBottom: 16,
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
  },
  field: {
    marginBottom: 11,
    gap: 5,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  input: {
    height: 42,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontFamily: fonts.body,
    fontSize: 13.5,
  },
  passwordBox: {
    height: 42,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    height: 40,
    fontFamily: fonts.body,
    fontSize: 13.5,
    paddingVertical: 0,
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
  submit: {
    marginTop: 6,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  footer: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: 12,
  },
  footerLink: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  note: {
    marginTop: 16,
    textAlign: 'center',
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 16,
  },
})
