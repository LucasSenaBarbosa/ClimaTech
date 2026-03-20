'use client'

import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { StatusIndicator } from '@/components/dashboard/StatusIndicator'
import { getIndicatorStatus } from '@/utils/validators'
import type { Room, DeviceState, DeviceMode } from '@/types'

interface RoomCardProps {
  room: Room
  deviceState?: DeviceState
}

const modeLabel: Record<DeviceMode, string> = {
  cool: 'Refrigerar',
  fan: 'Ventilador',
  dry: 'Desumidificar',
  heat: 'Aquecer',
  auto: 'Automático',
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  )
}

export function RoomCard({ room, deviceState }: RoomCardProps) {
  const router = useRouter()

  const status = deviceState
    ? getIndicatorStatus(deviceState.currentTemp, room.idealTempMin, room.idealTempMax)
    : 'ok'

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => router.push(`/rooms/${room.id}`)}
      onKeyDown={(e) => e.key === 'Enter' && router.push(`/rooms/${room.id}`)}
      className="cursor-pointer"
    >
    <Card className="relative transition-shadow hover:shadow-md active:shadow-sm">
      {/* Status indicator — top right */}
      <div className="absolute top-4 right-4">
        <StatusIndicator status={status} size="sm" />
      </div>

      {/* Room name + location */}
      <div className="pr-20 mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base leading-tight">
          {room.name}
        </h3>
        {room.location && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{room.location}</p>
        )}
      </div>

      {/* Current temperature — large */}
      <div className="mb-3">
        <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">
          {deviceState != null ? `${deviceState.currentTemp}°C` : '—'}
        </span>
      </div>

      {/* Device status + mode */}
      <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 mb-3">
        <span
          className={`inline-flex items-center gap-1 font-medium ${
            deviceState?.isOn ? 'text-green-600 dark:text-green-400' : 'text-gray-400'
          }`}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: deviceState?.isOn ? '#22c55e' : '#9ca3af' }}
            aria-hidden="true"
          />
          {deviceState?.isOn ? 'Ligado' : 'Desligado'}
        </span>
        {deviceState?.isOn && (
          <span className="text-gray-400">·</span>
        )}
        {deviceState?.isOn && (
          <span>{modeLabel[deviceState.mode] ?? deviceState.mode}</span>
        )}
      </div>

      {/* Last updated */}
      {deviceState && (
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Atualizado: {formatTimestamp(deviceState.lastUpdated)}
        </p>
      )}
    </Card>
    </div>
  )
}
