'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/hooks/useTheme'
import { ThemeToggle } from '@/components/settings/ThemeToggle'
import { ColorPicker } from '@/components/settings/ColorPicker'
import { OpacitySlider } from '@/components/settings/OpacitySlider'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import * as authService from '@/services/authService'

export default function SettingsPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading, logout, updateUser, verify2FA } = useAuth()
  const { preferences, savePreferences } = useTheme()

  // Account fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined)
  const [avatarError, setAvatarError] = useState('')
  const [accountSaved, setAccountSaved] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 2FA
  const [twoFAToken, setTwoFAToken] = useState('')
  const [twoFAError, setTwoFAError] = useState('')
  const [twoFASuccess, setTwoFASuccess] = useState(false)
  const [twoFALoading, setTwoFALoading] = useState(false)

  // Theme save feedback
  const [themeSaved, setThemeSaved] = useState(false)

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login')
    }
  }, [authLoading, isAuthenticated, router])

  // Populate fields from user
  useEffect(() => {
    if (user) {
      setName(user.name)
      setEmail(user.email)
      setAvatarPreview(user.avatarUrl)
    }
  }, [user])

  if (!isAuthenticated && !authLoading) return null

  // --- Avatar upload ---
  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarError('')
    try {
      const url = authService.uploadAvatar(file)
      setAvatarPreview(url)
      updateUser({ avatarUrl: url })
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Erro ao enviar foto.')
    }
  }

  // --- Save account ---
  function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault()
    updateUser({ name: name.trim(), email: email.trim() })
    setAccountSaved(true)
    setTimeout(() => setAccountSaved(false), 2500)
  }

  // --- 2FA toggle ---
  async function handle2FA(e: React.FormEvent) {
    e.preventDefault()
    setTwoFAError('')
    setTwoFALoading(true)
    try {
      const ok = await verify2FA(twoFAToken)
      if (ok) {
        updateUser({ twoFactorEnabled: !user?.twoFactorEnabled })
        setTwoFASuccess(true)
        setTwoFAToken('')
        setTimeout(() => setTwoFASuccess(false), 2500)
      }
    } catch (err) {
      setTwoFAError(err instanceof Error ? err.message : 'Token inválido.')
    } finally {
      setTwoFALoading(false)
    }
  }

  // --- Save theme ---
  function handleSaveTheme() {
    savePreferences(preferences)
    setThemeSaved(true)
    setTimeout(() => setThemeSaved(false), 2500)
  }

  // --- Logout ---
  function handleLogout() {
    logout()
    router.replace('/login')
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Configurações</h1>

        {/* ── Conta ── */}
        <section className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Conta</h2>

          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0">
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt="Foto de perfil"
                  className="h-16 w-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                />
              ) : (
                <div className="h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-2xl font-bold text-blue-600 dark:text-blue-300">
                  {user?.name?.[0]?.toUpperCase() ?? '?'}
                </div>
              )}
            </div>
            <div className="space-y-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Alterar foto
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={handleAvatarChange}
                aria-label="Upload de foto de perfil"
              />
              {avatarError && (
                <p className="text-xs text-red-500">{avatarError}</p>
              )}
              <p className="text-xs text-gray-400">JPG ou PNG, máx. 2 MB</p>
            </div>
          </div>

          {/* Name + email form */}
          <form onSubmit={handleSaveAccount} className="space-y-4">
            <Input
              id="settings-name"
              name="settings-name"
              label="Nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              id="settings-email"
              name="settings-email"
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="flex items-center gap-3">
              <Button type="submit" size="sm">Salvar dados</Button>
              {accountSaved && (
                <span className="text-sm text-green-600 dark:text-green-400">Salvo!</span>
              )}
            </div>
          </form>
        </section>

        {/* ── Segurança / 2FA ── */}
        <section className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Segurança</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <span>Autenticação em dois fatores (2FA):</span>
            <span className={user?.twoFactorEnabled ? 'text-green-600 dark:text-green-400 font-medium' : 'text-gray-400'}>
              {user?.twoFactorEnabled ? 'Ativada' : 'Desativada'}
            </span>
          </div>
          <form onSubmit={handle2FA} className="space-y-3">
            <Input
              id="settings-2fa"
              name="settings-2fa"
              label={user?.twoFactorEnabled ? 'Token para desativar 2FA' : 'Token para ativar 2FA'}
              value={twoFAToken}
              onChange={(e) => setTwoFAToken(e.target.value)}
              placeholder="000000"
              maxLength={6}
              error={twoFAError}
            />
            <div className="flex items-center gap-3">
              <Button type="submit" size="sm" loading={twoFALoading} variant={user?.twoFactorEnabled ? 'danger' : 'primary'}>
                {user?.twoFactorEnabled ? 'Desativar 2FA' : 'Ativar 2FA'}
              </Button>
              {twoFASuccess && (
                <span className="text-sm text-green-600 dark:text-green-400">Atualizado!</span>
              )}
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Token de teste: <span className="font-mono">123456</span>
            </p>
          </form>
        </section>

        {/* ── Aparência ── */}
        <section className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Aparência</h2>

          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Tema</p>
            <ThemeToggle />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Cor de fundo</p>
            <ColorPicker />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Opacidade</p>
            <OpacitySlider />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button size="sm" onClick={handleSaveTheme}>Salvar aparência</Button>
            {themeSaved && (
              <span className="text-sm text-green-600 dark:text-green-400">Salvo!</span>
            )}
          </div>
        </section>

        {/* ── Logout ── */}
        <section className="rounded-xl border border-red-100 bg-white dark:border-red-900/30 dark:bg-gray-800 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Sessão</h2>
          <Button variant="danger" onClick={handleLogout}>Sair da conta</Button>
        </section>
      </div>
    </main>
  )
}
