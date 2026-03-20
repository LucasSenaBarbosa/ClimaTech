'use client'

import { useTheme } from '@/hooks/useTheme'

export function ThemeToggle() {
  const { preferences, setMode } = useTheme()
  const isDark = preferences.mode === 'dark'

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-600 dark:text-gray-400">Claro</span>
      <button
        role="switch"
        aria-checked={isDark}
        aria-label="Alternar tema claro/escuro"
        onClick={() => setMode(isDark ? 'light' : 'dark')}
        className={[
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
          'transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
          isDark ? 'bg-blue-600' : 'bg-gray-300',
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0',
            'transition duration-200 ease-in-out',
            isDark ? 'translate-x-5' : 'translate-x-0',
          ].join(' ')}
        />
      </button>
      <span className="text-sm text-gray-600 dark:text-gray-400">Escuro</span>
    </div>
  )
}
