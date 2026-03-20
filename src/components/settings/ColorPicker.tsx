'use client'

import { useTheme } from '@/hooks/useTheme'

// Paleta de cores predefinidas
const PRESET_COLORS = [
  '#f0f4f8', '#ffffff', '#f8fafc', '#f1f5f9',
  '#fef3c7', '#fce7f3', '#ede9fe', '#dbeafe',
  '#dcfce7', '#ffedd5', '#fee2e2', '#e0f2fe',
  '#1e293b', '#0f172a', '#1e1b4b', '#14532d',
  '#7c3aed', '#2563eb', '#059669', '#dc2626',
]

export function ColorPicker() {
  const { preferences, setBackgroundColor } = useTheme()
  const current = preferences.backgroundColor

  return (
    <div className="space-y-3">
      {/* Native color input */}
      <div className="flex items-center gap-3">
        <label
          htmlFor="bg-color-input"
          className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap"
        >
          Cor personalizada:
        </label>
        <input
          id="bg-color-input"
          type="color"
          value={current}
          onChange={(e) => setBackgroundColor(e.target.value)}
          className="h-9 w-16 cursor-pointer rounded-lg border border-gray-300 bg-white p-0.5 dark:border-gray-600 dark:bg-gray-800"
          aria-label="Selecionar cor de fundo personalizada"
        />
        <span className="font-mono text-xs text-gray-500 dark:text-gray-400">{current}</span>
      </div>

      {/* Preset palette */}
      <div>
        <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">Paleta rápida:</p>
        <div className="flex flex-wrap gap-2">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setBackgroundColor(color)}
              title={color}
              aria-label={`Cor de fundo ${color}`}
              aria-pressed={current === color}
              style={{ backgroundColor: color }}
              className={[
                'h-7 w-7 rounded-md border-2 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                current === color
                  ? 'border-blue-500 scale-110'
                  : 'border-gray-300 dark:border-gray-600',
              ].join(' ')}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
