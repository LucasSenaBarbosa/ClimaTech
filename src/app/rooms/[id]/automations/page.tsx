'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useRooms } from '@/contexts/RoomsContext'
import { RuleList } from '@/components/automation/RuleList'
import { RuleForm } from '@/components/automation/RuleForm'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import * as automationService from '@/services/automationService'
import type { AutomationRule } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default function AutomationsPage({ params }: PageProps) {
  const { id } = use(params)
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { rooms } = useRooms()

  const room = rooms.find((r) => r.id === id)

  const [rules, setRules] = useState<AutomationRule[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingRule, setEditingRule] = useState<AutomationRule | undefined>(undefined)

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login')
    }
  }, [authLoading, isAuthenticated, router])

  // Load rules
  useEffect(() => {
    if (id) {
      setRules(automationService.getRules(id))
    }
  }, [id])

  if (!isAuthenticated && !authLoading) return null

  function handleSave(_rule: AutomationRule) {
    setRules(automationService.getRules(id))
    setIsFormOpen(false)
    setEditingRule(undefined)
  }

  function handleToggle(ruleId: string) {
    automationService.toggleRule(ruleId)
    setRules(automationService.getRules(id))
  }

  function handleEdit(rule: AutomationRule) {
    setEditingRule(rule)
    setIsFormOpen(true)
  }

  function handleDelete(ruleId: string) {
    automationService.deleteRule(ruleId)
    setRules(automationService.getRules(id))
  }

  function handleOpenNew() {
    setEditingRule(undefined)
    setIsFormOpen(true)
  }

  function handleCloseForm() {
    setIsFormOpen(false)
    setEditingRule(undefined)
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back link */}
        <Link
          href={`/rooms/${id}`}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Voltar para {room?.name ?? 'a sala'}
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Automações{room ? ` — ${room.name}` : ''}
          </h1>
          <Button onClick={handleOpenNew} size="sm">
            + Nova regra
          </Button>
        </div>

        {/* Rule list */}
        <RuleList
          rules={rules}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {/* Form modal */}
        <Modal
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          title={editingRule ? 'Editar regra' : 'Nova regra'}
        >
          <RuleForm
            roomId={id}
            rooms={rooms}
            onSave={handleSave}
            onCancel={handleCloseForm}
            initialRule={editingRule}
          />
        </Modal>
      </div>
    </main>
  )
}
