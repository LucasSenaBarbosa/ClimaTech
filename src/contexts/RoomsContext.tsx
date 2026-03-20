'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { Room, DeviceState } from '@/types'
import { getRooms, createRoom, updateRoom, deleteRoom } from '@/services/roomService'
import { getDeviceState, sendCommand } from '@/services/deviceService'
import type { DeviceCommand } from '@/services/deviceService'
import { OWNER_ID } from '@/config/constants'

interface RoomsContextValue {
  rooms: Room[]
  deviceStates: Record<string, DeviceState>
  isLoading: boolean
  addRoom: (data: Omit<Room, 'id' | 'createdAt'>) => Room
  updateRoom: (id: string, data: Partial<Omit<Room, 'id' | 'userId' | 'createdAt'>>) => Room
  deleteRoom: (id: string) => void
  updateDeviceState: (roomId: string, cmd: DeviceCommand) => Promise<DeviceState>
}

export const RoomsContext = createContext<RoomsContextValue | null>(null)

export function RoomsProvider({ children }: { children: ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>([])
  const [deviceStates, setDeviceStates] = useState<Record<string, DeviceState>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initialRooms = getRooms(OWNER_ID)
    setRooms(initialRooms)

    const states: Record<string, DeviceState> = {}
    for (const room of initialRooms) {
      try {
        states[room.id] = getDeviceState(room.id)
      } catch {
        // device state not found — skip
      }
    }
    setDeviceStates(states)
    setIsLoading(false)
  }, [])

  function addRoom(data: Omit<Room, 'id' | 'createdAt'>): Room {
    const newRoom = createRoom(data)
    setRooms((prev) => [...prev, newRoom])
    return newRoom
  }

  function handleUpdateRoom(
    id: string,
    data: Partial<Omit<Room, 'id' | 'userId' | 'createdAt'>>
  ): Room {
    const updated = updateRoom(id, data)
    setRooms((prev) => prev.map((r) => (r.id === id ? updated : r)))
    return updated
  }

  function handleDeleteRoom(id: string): void {
    deleteRoom(id)
    setRooms((prev) => prev.filter((r) => r.id !== id))
    setDeviceStates((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  async function updateDeviceState(roomId: string, cmd: DeviceCommand): Promise<DeviceState> {
    const updated = await sendCommand(roomId, cmd)
    setDeviceStates((prev) => ({ ...prev, [roomId]: updated }))
    return updated
  }

  return (
    <RoomsContext.Provider
      value={{
        rooms,
        deviceStates,
        isLoading,
        addRoom,
        updateRoom: handleUpdateRoom,
        deleteRoom: handleDeleteRoom,
        updateDeviceState,
      }}
    >
      {children}
    </RoomsContext.Provider>
  )
}

export function useRooms(): RoomsContextValue {
  const ctx = useContext(RoomsContext)
  if (!ctx) {
    throw new Error('useRooms must be used within a RoomsProvider')
  }
  return ctx
}
