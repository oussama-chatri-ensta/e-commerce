import { Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext'
import { API_URL } from '../api/client'
import { fonts } from '../theme/colors'

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export default function AccountScreen({ navigation }) {
  const { theme, themeMode, user, token, favorites, signOut, toggleTheme, showToast } =
    useApp()
  const insets = useSafeAreaInsets()

  const logout = () => {
    Alert.alert('Log out', 'Do you want to end this session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          signOut()
          showToast('Logged out successfully', 'info')
        },
      },
    ])
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={[styles.title, { color: theme.ink }]}>Account</Text>
          <Text style={[styles.subtitle, { color: theme.inkMute }]}>
            Manage your SouqDZ session
          </Text>
        </View>
        <View style={[styles.avatarSmall, { backgroundColor: theme.chip }]}>
          <Ionicons name="person-outline" size={19} color={theme.accent} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {token && user ? (
          <View style={[styles.profile, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
              <Text style={[styles.avatarText, { color: theme.accentInk }]}>
                {initials(user.name)}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.name, { color: theme.ink }]}>{user.name}</Text>
              <Text style={[styles.email, { color: theme.inkMute }]}>{user.email}</Text>
            </View>
            <View style={[styles.authPill, { backgroundColor: theme.chip }]}>
              <Ionicons name="checkmark-circle" size={12} color={theme.ok} />
              <Text style={[styles.authPillText, { color: theme.ok }]}>
                {user.role === 'admin' ? 'Admin' : 'Signed in'}
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.welcome, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <View style={[styles.logoBadge, { backgroundColor: theme.chip }]}>
              <Image
                source={require('../../assets/logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={[styles.welcomeTitle, { color: theme.ink }]}>
              Welcome to SouqDZ
            </Text>
            <Text style={[styles.welcomeText, { color: theme.inkSoft }]}>
              Sign in to publish products and manage the items you sell.
            </Text>
            <View style={styles.welcomeActions}>
              <Pressable
                onPress={() => navigation.navigate('Login', { mode: 'login' })}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Text style={[styles.primaryText, { color: theme.accentInk }]}>
                  Sign in
                </Text>
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('Login', { mode: 'register' })}
                style={({ pressed }) => [
                  styles.outlineButton,
                  { borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[styles.outlineText, { color: theme.ink }]}>
                  Create account
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={[styles.menu, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          {token && (
            <Pressable
              onPress={() => navigation.navigate('Orders')}
              style={[styles.menuRow, { borderBottomColor: theme.line }]}
            >
              <View style={[styles.menuIcon, { backgroundColor: theme.chip }]}>
                <Ionicons name="receipt-outline" size={18} color={theme.accent} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={[styles.menuTitle, { color: theme.ink }]}>Orders</Text>
                <Text style={[styles.menuSub, { color: theme.inkMute }]}>
                  Your purchases and requests for your products
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={theme.inkMute} />
            </Pressable>
          )}

          {token && (
            <Pressable
              onPress={() => navigation.navigate('ProductForm')}
              style={[styles.menuRow, { borderBottomColor: theme.line }]}
            >
              <View style={[styles.menuIcon, { backgroundColor: theme.chip }]}>
                <Ionicons name="add-circle-outline" size={18} color={theme.accent} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={[styles.menuTitle, { color: theme.ink }]}>Sell an item</Text>
                <Text style={[styles.menuSub, { color: theme.inkMute }]}>
                  Publish a new product with a JWT protected request
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={theme.inkMute} />
            </Pressable>
          )}

          <Pressable
            onPress={() => navigation.navigate('Saved')}
            style={[styles.menuRow, { borderBottomColor: theme.line }]}
          >
            <View style={[styles.menuIcon, { backgroundColor: theme.chip }]}>
              <Ionicons name="heart-outline" size={18} color="#e0315b" />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={[styles.menuTitle, { color: theme.ink }]}>Saved items</Text>
              <Text style={[styles.menuSub, { color: theme.inkMute }]}>
                {favorites.length} product{favorites.length === 1 ? '' : 's'} in your list
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.inkMute} />
          </Pressable>

          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: theme.chip }]}>
              <Ionicons
                name={themeMode === 'dark' ? 'moon-outline' : 'sunny-outline'}
                size={18}
                color={theme.accent}
              />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={[styles.menuTitle, { color: theme.ink }]}>Dark mode</Text>
              <Text style={[styles.menuSub, { color: theme.inkMute }]}>
                Same warm palette as the web app
              </Text>
            </View>
            <Switch
              value={themeMode === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.line, true: theme.accent }}
              thumbColor={theme.surface}
            />
          </View>
        </View>

        {token && (
          <Pressable
            onPress={logout}
            style={({ pressed }) => [
              styles.logout,
              { borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name="log-out-outline" size={16} color={theme.danger} />
            <Text style={[styles.logoutText, { color: theme.danger }]}>Log out</Text>
          </Pressable>
        )}

        <View style={styles.about}>
          <Text style={[styles.aboutText, { color: theme.inkMute }]}>
            SouqDZ Mobile · ENSTA WAMD · TD/TP 5
          </Text>
          <Text style={[styles.aboutText, { color: theme.inkMute }]}>{API_URL}</Text>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  avatarSmall: {
    width: 38,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 14,
    paddingBottom: 30,
    gap: 12,
  },
  profile: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 16,
  },
  email: {
    fontFamily: fonts.body,
    fontSize: 11.5,
  },
  authPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  authPillText: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
  },
  welcome: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 40,
    height: 40,
  },
  welcomeTitle: {
    marginTop: 12,
    fontFamily: fonts.display,
    fontSize: 20,
  },
  welcomeText: {
    marginTop: 5,
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
  },
  welcomeActions: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 9,
  },
  primaryButton: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  outlineButton: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  menu: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextWrap: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  menuSub: {
    fontFamily: fonts.body,
    fontSize: 10.5,
  },
  logout: {
    height: 42,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  logoutText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  about: {
    marginTop: 8,
    alignItems: 'center',
    gap: 4,
  },
  aboutText: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    textAlign: 'center',
  },
})
