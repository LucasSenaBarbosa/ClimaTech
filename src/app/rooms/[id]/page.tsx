'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useRooms } from '@/contexts/RoomsContext'
import { getTemperatureHistory } from '@/services/deviceService'
import { DeviceControls } from '@/components/rooms/DeviceControls'
import { TemperatureChart } from '@/components/monitoring/TemperatureChart'
import { ConnectionAlert } from '@/components/monitoring/ConnectionAlert'
import type { DeviceState, TemperatureReading } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default function RoomDetailPage({ params }: PageProps) {
  const { id } = use(params)
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { rooms, deviceStates } = useRooms()

  const room = rooms.find((r) => r.id === id)
  const deviceState = deviceStates[id]

  const [localState, setLocalState] = useState<DeviceState | undefined>(deviceState)
  const [history, setHistory] = useState<TemperatureReading[]>([])
  const [isConnected] = useState(true)

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login')
    }
  }, [authLoading, isAuthenticated, router])

  // Sync device state from context
  useEffect(() => {
    setLocalState(deviceStates[id])
  }, [deviceStates, id])

  // Load temperature history
  useEffect(() => {
    if (id) {
      setHistory(getTemperatureHistory(id))
    }
  }, [id])

  function handleDeviceUpdate(updated: DeviceState) {
    setLocalState(updated)
  }

  if (!isAuthenticated && !authLoading) return null

  if (!room) {
    return (
      <main className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <p className="text-gray-500 dark:text-gray-400">Sala não encontrada.</p>
          <Link href="/dashboard" className="text-blue-600 hover:underline text-sm mt-2 inline-block">
            ← Voltar ao Dashboard
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back button */}
        <button
          onClick={() => router.push('/dashboard')}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Voltar ao Dashboard
        </button>

        {/* Room header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{room.name}</h1>
          {room.location && (
            <p className="text-gray-500 dark:text-gray-400 mt-0.5">{room.location}</p>
          )}
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Temperatura ideal: {room.idealTempMin}°C – {room.idealTempMax}°C
          </p>
        </div>

        {/* Connection alert */}
        <ConnectionAlert isConnected={isConnected} />

        {/* Device controls */}
        {localState ? (
          <section className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Controle do dispositivo</h2>
            <DeviceControls
              roomId={id}
              state={localState}
              onUpdate={(updated) => handleDeviceUpdate(updated)}
            />
          </section>
        ) : (
          <p className="text-gray-400 dark:text-gray-500 text-sm">Estado do dispositivo indisponível.</p>
        )}

        {/* Temperature chart */}
        {history.length > 0 && (
          <section className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Histórico de temperatura</h2>
            <TemperatureChart readings={history} roomName={room.name} />
          </section>
        )}

        {/* Link to automations */}
        <div>
          <Link
            href={`/rooms/${id}/automations`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Ver automações desta sala
          </Link>
        </div>

      </div>
    </main>
  )
}
