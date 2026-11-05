import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

function preferred(): Theme {
  try {
    const stored = localStorage.getItem('theme')
    if (stored === 'dark' || stored === 'light') return stored
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function applyStoredTheme() {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', preferred() === 'dark')
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light')
  useEffect(() => setTheme(preferred()), [])
  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    try { localStorage.setItem('theme', next) } catch { /* ignore */ }
  }
  return { theme, toggle }
}
