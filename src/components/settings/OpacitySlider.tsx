'use client'

import { useTheme } from '@/hooks/useTheme'

export function OpacitySlider() {
  const { preferences, setOpacity } = useTheme()
  const value = preferences.backgroundOpacity

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="opacity-slider"
          className="text-sm text-gray-600 dark:text-gray-400"
        >
          Opacidade do fundo
        </label>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {value}%
        </span>
      </div>
      <input
        id="opacity-slider"
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => setOpacity(Number(e.target.value))}
        aria-label="Opacidade do fundo"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="w-full h-2 cursor-pointer appearance-none rounded-full bg-gray-200 dark:bg-gray-700 accent-blue-600"
      />
      <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  )
}
