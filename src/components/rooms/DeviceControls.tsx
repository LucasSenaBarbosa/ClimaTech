'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { DeviceState, DeviceMode, FanSpeed } from '@/types'
import { sendCommand } from '@/services/deviceService'

interface DeviceControlsProps {
  roomId: string
  state: DeviceState
  onUpdate: (state: DeviceState) => void
}

const MODES: { value: DeviceMode; label: string; icon: string }[] = [
  { value: 'cool', label: 'Refrigerar', icon: '❄️' },
  { value: 'fan', label: 'Ventilador', icon: '💨' },
  { value: 'dry', label: 'Desumidificar', icon: '💧' },
  { value: 'heat', label: 'Aquecer', icon: '🔥' },
  { value: 'auto', label: 'Automático', icon: '🔄' },
]

const FAN_SPEEDS: { value: FanSpeed; label: string }[] = [
  { value: 'low', label: 'Baixa' },
  { value: 'medium', label: 'Média' },
  { value: 'high', label: 'Alta' },
  { value: 'auto', label: 'Auto' },
]

export function DeviceControls({ roomId, state, onUpdate }: DeviceControlsProps) {
  const [localState, setLocalState] = useState<DeviceState>(state)
  const [toast, setToast] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function showError(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }

  async function dispatch(
    optimistic: DeviceState,
    cmd: Parameters<typeof sendCommand>[1]
  ) {
    const previous = localState
    setLocalState(optimistic)
    setLoading(true)
    try {
      const updated = await sendCommand(roomId, cmd)
      setLocalState(updated)
      onUpdate(updated)
    } catch (err) {
      setLocalState(previous)
      showError(err instanceof Error ? err.message : 'Erro ao enviar comando.')
    } finally {
      setLoading(false)
    }
  }

  function togglePower() {
    const next = { ...localState, isOn: !localState.isOn }
    dispatch(next, { command: 'set_power', value: next.isOn ? 'on' : 'off' })
  }

  function changeTemp(delta: number) {
    const next = Math.min(30, Math.max(16, localState.targetTemp + delta))
    if (next === localState.targetTemp) return
    dispatch({ ...localState, targetTemp: next }, { command: 'set_temp', value: next })
  }

  function changeMode(mode: DeviceMode) {
    dispatch({ ...localState, mode }, { command: 'set_mode', value: mode })
  }

  function changeFanSpeed(fanSpeed: FanSpeed) {
    dispatch({ ...localState, fanSpeed }, { command: 'set_fan_speed', value: fanSpeed })
  }

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-300">
          {toast}
        </div>
      )}

      {/* Power toggle */}
      <div className="flex items-center justify-between">
        <span className="font-medium text-gray-700 dark:text-gray-200">Dispositivo</span>
        <button
          onClick={togglePower}
          disabled={loading}
          aria-pressed={localState.isOn}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 ${
            localState.isOn ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
              localState.isOn ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
          <span className="sr-only">{localState.isOn ? 'Desligar' : 'Ligar'}</span>
        </button>
      </div>

      {/* Temperature slider */}
      <div>
        <p className="font-medium text-gray-700 dark:text-gray-200 mb-3">Temperatura alvo</p>
        <div className="flex items-center gap-4">
          <Button variant="secondary" size="sm" onClick={() => changeTemp(-1)} disabled={loading || localState.targetTemp <= 16}>
            −
          </Button>
          <span className="text-3xl font-bold text-gray-900 dark:text-gray-100 w-20 text-center">
            {localState.targetTemp}°C
          </span>
          <Button variant="secondary" size="sm" onClick={() => changeTemp(1)} disabled={loading || localState.targetTemp >= 30}>
            +
          </Button>
        </div>
        <input
          type="range"
          min={16}
          max={30}
          value={localState.targetTemp}
          onChange={(e) => changeTemp(Number(e.target.value) - localState.targetTemp)}
          disabled={loading}
          className="w-full mt-3 accent-blue-600"
          aria-label="Temperatura alvo"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>16°C</span>
          <span>30°C</span>
        </div>
      </div>

      {/* Mode selector */}
      <div>
        <p className="font-medium text-gray-700 dark:text-gray-200 mb-3">Modo</p>
        <div className="flex flex-wrap gap-2">
          {MODES.map(({ value, label, icon }) => (
            <button
              key={value}
              onClick={() => changeMode(value)}
              disabled={loading}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors disabled:opacity-50 ${
                localState.mode === value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <span aria-hidden="true">{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Fan speed selector */}
      <div>
        <p className="font-medium text-gray-700 dark:text-gray-200 mb-3">Velocidade do ventilador</p>
        <div className="flex flex-wrap gap-2">
          {FAN_SPEEDS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => changeFanSpeed(value)}
              disabled={loading}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors disabled:opacity-50 ${
                localState.fanSpeed === value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
