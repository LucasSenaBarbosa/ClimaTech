'use client'

import { useState, useMemo } from 'react'
import type { Room, DeviceState } from '@/types'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface RoomListProps {
  rooms: Room[]
  deviceStates: Record<string, DeviceState>
  onEdit: (room: Room) => void
  onDelete: (id: string) => void
}

type SortKey = 'name' | 'temperature'

export function RoomList({ rooms, deviceStates, onEdit, onDelete }: RoomListProps) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('name')

  const filtered = useMemo(
    () =>
      rooms
        .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => {
          if (sortKey === 'name') {
            return a.name.localeCompare(b.name)
          }
          const tempA = deviceStates[a.id]?.currentTemp ?? -Infinity
          const tempB = deviceStates[b.id]?.currentTemp ?? -Infinity
          return tempA - tempB
        }),
    [rooms, deviceStates, search, sortKey]
  )

  return (
    <div className="space-y-4">
      {/* Search + sort controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            id="room-search"
            name="room-search"
            placeholder="Buscar por nome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar sala por nome"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">Ordenar:</span>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            aria-label="Ordenar salas"
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option value="name">Nome (A–Z)</option>
            <option value="temperature">Temperatura atual</option>
          </select>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <Card>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-6">
            {rooms.length === 0 ? 'Nenhuma sala cadastrada' : 'Nenhuma sala encontrada para a busca.'}
          </p>
        </Card>
      )}

      {/* Room cards */}
      <ul className="space-y-3">
        {filtered.map((room) => {
          const state = deviceStates[room.id]
          return (
            <li key={room.id}>
              <Card>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {room.name}
                    </p>
                    {room.location && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">{room.location}</p>
                    )}
                    <div className="flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400">
                      <span>
                        Temp. atual:{' '}
                        <span className="font-medium text-gray-700 dark:text-gray-300">
                          {state ? `${state.currentTemp}°C` : '—'}
                        </span>
                      </span>
                      <span>
                        Dispositivo:{' '}
                        <span
                          className={[
                            'font-medium',
                            state?.isOn
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-gray-400 dark:text-gray-500',
                          ].join(' ')}
                        >
                          {state ? (state.isOn ? 'Ligado' : 'Desligado') : '—'}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(room)}
                      aria-label={`Editar sala ${room.name}`}
                      title="Editar"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(room.id)}
                      aria-label={`Excluir sala ${room.name}`}
                      title="Excluir"
                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
