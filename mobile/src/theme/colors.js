export const light = {
  mode: 'light',
  bg: '#f6f4ef',
  surface: '#fffdf9',
  sunk: '#ede9df',
  ink: '#221f17',
  inkSoft: '#565349',
  inkMute: '#8b877b',
  line: '#e4e0d3',
  accent: '#e05c1a',
  accentStrong: '#c94d10',
  accentInk: '#fff3e8',
  chip: '#f0ebe0',
  star: '#eda41c',
  ok: '#2f9e5f',
  danger: '#d64545',
  overlay: 'rgba(12, 10, 7, 0.5)',
}

export const dark = {
  mode: 'dark',
  bg: '#16151a',
  surface: '#1f1e24',
  sunk: '#131217',
  ink: '#f0ede5',
  inkSoft: '#b8b4a9',
  inkMute: '#7f7c74',
  line: '#2d2c34',
  accent: '#f6873f',
  accentStrong: '#ffa367',
  accentInk: '#291407',
  chip: '#26242b',
  star: '#f7b83d',
  ok: '#52c07f',
  danger: '#ef6b6b',
  overlay: 'rgba(0, 0, 0, 0.6)',
}

export const fonts = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  display: 'SpaceGrotesk_600SemiBold',
  displayBold: 'SpaceGrotesk_700Bold',
}

export function getTheme(mode) {
  return mode === 'dark' ? dark : light
}
