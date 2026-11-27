import { createTheme } from '@mui/material/styles'

// 클리어 스카이: 흰 바탕 + 블루 하나, 옅은 블루 그레이 면으로 영역을 나눈다.
// 값의 근거는 references/cloud-storage/클리어-스카이.md 참고.
const theme = createTheme({
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#1A73E8', light: '#E8F1FD', contrastText: '#FFFFFF' },
        secondary: { main: '#0EA5E9', contrastText: '#FFFFFF' },
        success: { main: '#16A34A' },
        error: { main: '#E5484D' },
        warning: { main: '#F59E0B' },
        background: { default: '#F5F7FA', paper: '#FFFFFF' },
        text: { primary: '#14171C', secondary: '#5B6270' },
        divider: '#DDE1E8',
        sky: {
          soft: '#E8F1FD',
          surface: '#F0F4FA',
          drop: 'rgba(26, 115, 232, 0.12)',
        },
        fileKind: {
          folder: '#1A73E8',
          image: '#0EA5E9',
          video: '#7C5CDB',
          audio: '#D9468F',
          doc: '#2563EB',
          sheet: '#16A34A',
          pdf: '#E5484D',
          archive: '#B7791F',
          other: '#5B6270',
        },
      },
    },
    dark: {
      palette: {
        primary: { main: '#5B9DF5', light: '#1C2B42', contrastText: '#0F141B' },
        secondary: { main: '#38BDF8', contrastText: '#0F141B' },
        success: { main: '#4ADE80' },
        error: { main: '#F87171' },
        warning: { main: '#FBBF24' },
        background: { default: '#0F141B', paper: '#171D26' },
        text: { primary: '#EEF1F5', secondary: '#A3ABB8' },
        divider: '#2A323E',
        sky: {
          soft: '#1C2B42',
          surface: '#131922',
          drop: 'rgba(91, 157, 245, 0.16)',
        },
        fileKind: {
          folder: '#5B9DF5',
          image: '#38BDF8',
          video: '#A78BFA',
          audio: '#F472B6',
          doc: '#60A5FA',
          sheet: '#4ADE80',
          pdf: '#F87171',
          archive: '#FBBF24',
          other: '#A3ABB8',
        },
      },
    },
  },
  typography: {
    fontFamily:
      '"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif',
    h1: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.3 },
    h2: { fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.4 },
    h3: { fontSize: '1rem', fontWeight: 600 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    caption: { fontSize: '0.8125rem' },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 8 },
  spacing: 8,
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiPaper: {
      styleOverrides: { outlined: { borderRadius: 12 } },
    },
  },
})

export default theme
