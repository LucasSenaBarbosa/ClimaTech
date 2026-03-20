'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useRooms } from '@/contexts/RoomsContext'
import { RoomForm } from '@/components/rooms/RoomForm'
import type { Room } from '@/types'
import { OWNER_ID } from '@/config/constants'

export default function NewRoomPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const { addRoom } = useRooms()

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login')
    }
  }, [authLoading, isAuthenticated, router])

  if (!isAuthenticated && !authLoading) return null

  const userId = user?.id ?? OWNER_ID

  function handleSave(roomData: Room) {
    addRoom({
      userId,
      name: roomData.name,
      deviceId: roomData.deviceId,
      location: roomData.location,
      idealTempMin: roomData.idealTempMin,
      idealTempMax: roomData.idealTempMax,
    })
    router.replace('/rooms')
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
      <div className="max-w-lg mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Nova Sala</h1>
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-6 shadow-sm">
          <RoomForm
            userId={userId}
            onSave={handleSave}
            onCancel={() => router.push('/rooms')}
          />
        </div>
      </div>
    </main>
  )
}
