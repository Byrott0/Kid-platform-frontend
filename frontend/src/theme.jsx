import { createContext, useContext, useEffect, useState } from 'react'

/* Dit bestand exporteert bewust zowel de provider als de bijbehorende hook. */
/* eslint-disable react-refresh/only-export-components */

const THEME_KEY = 'subbi_theme'
const ThemeContext = createContext(null)

function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY)

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme moet binnen ThemeProvider worden gebruikt')
  }

  return context
}

export function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      className={`themeToggle ${className}`.trim()}
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Schakel lichte modus in' : 'Schakel donkere modus in'}
      title={isDark ? 'Lichte modus' : 'Donkere modus'}
    >
      <span className="themeToggleIcon" aria-hidden="true">
        {isDark ? '☀' : '☾'}
      </span>
      <span className="themeToggleLabel">{isDark ? 'Licht' : 'Donker'}</span>
    </button>
  )
}
