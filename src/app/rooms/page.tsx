'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useRooms } from '@/contexts/RoomsContext'
import { RoomList } from '@/components/rooms/RoomList'
import { RoomForm } from '@/components/rooms/RoomForm'
import { DeleteRoomModal } from '@/components/rooms/DeleteRoomModal'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { Room } from '@/types'

export default function RoomsPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const { rooms, deviceStates, deleteRoom, updateRoom } = useRooms()

  const [pendingDelete, setPendingDelete] = useState<Room | null>(null)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login')
    }
  }, [authLoading, isAuthenticated, router])

  if (!isAuthenticated && !authLoading) return null

  function handleEdit(room: Room) {
    setEditingRoom(room)
  }

  function handleEditSave(roomData: Room) {
    if (!editingRoom) return
    updateRoom(editingRoom.id, {
      name: roomData.name,
      deviceId: roomData.deviceId,
      location: roomData.location,
      idealTempMin: roomData.idealTempMin,
      idealTempMax: roomData.idealTempMax,
    })
    setEditingRoom(null)
  }

  function handleDeleteRequest(id: string) {
    const room = rooms.find((r) => r.id === id)
    if (room) setPendingDelete(room)
  }

  function handleDeleteConfirm() {
    if (pendingDelete) {
      deleteRoom(pendingDelete.id)
      setPendingDelete(null)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Minhas Salas</h1>
          <Button onClick={() => router.push('/rooms/new')} size="sm">
            + Nova sala
          </Button>
        </div>

        {/* Room list */}
        <RoomList
          rooms={rooms}
          deviceStates={deviceStates}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
        />

        {/* Edit modal */}
        {editingRoom && (
          <Modal
            isOpen={!!editingRoom}
            onClose={() => setEditingRoom(null)}
            title="Editar sala"
          >
            <RoomForm
              userId={user?.id ?? editingRoom.userId}
              initialRoom={editingRoom}
              onSave={handleEditSave}
              onCancel={() => setEditingRoom(null)}
            />
          </Modal>
        )}

        {/* Delete confirmation modal */}
        {pendingDelete && (
          <DeleteRoomModal
            isOpen={!!pendingDelete}
            roomName={pendingDelete.name}
            onConfirm={handleDeleteConfirm}
            onCancel={() => setPendingDelete(null)}
          />
        )}
      </div>
    </main>
  )
}
