'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { validateEmail } from '@/utils/validators'

export function RegisterForm() {
  const { register } = useAuth()
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nameError, setNameError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [genericError, setGenericError] = useState('')
  const [loading, setLoading] = useState(false)

  function validateFields(): boolean {
    let valid = true
    setNameError('')
    setEmailError('')
    setPasswordError('')
    setGenericError('')

    if (!name.trim()) {
      setNameError('Nome é obrigatório.')
      valid = false
    }

    if (!email) {
      setEmailError('E-mail é obrigatório.')
      valid = false
    } else {
      try {
        validateEmail(email)
      } catch {
        setEmailError('E-mail inválido.')
        valid = false
      }
    }

    if (!password) {
      setPasswordError('Senha é obrigatória.')
      valid = false
    } else if (password.length < 8) {
      setPasswordError('A senha deve ter pelo menos 8 caracteres.')
      valid = false
    } else if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setPasswordError('A senha deve conter letras e números.')
      valid = false
    }

    return valid
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validateFields()) return

    setLoading(true)
    try {
      await register(name.trim(), email, password)
      router.push('/login')
    } catch (err) {
      setGenericError(err instanceof Error ? err.message : 'Erro ao criar conta. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8">
        {/* Logo / título */}
        <div className="flex flex-col items-center gap-2 mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-900/30">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-8 h-8 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            >
              <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            ClimaTech
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Crie sua conta gratuitamente
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <Input
            label="Nome"
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Seu nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={nameError}
            required
          />

          <Input
            label="E-mail"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError}
            required
          />

          <div className="flex flex-col gap-1">
            <Input
              label="Senha"
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={passwordError}
              required
            />
            {!passwordError && (
              <p className="text-xs text-gray-400 dark:text-gray-500 pl-0.5">
                Mínimo 8 caracteres com letras e números.
              </p>
            )}
          </div>

          {genericError && (
            <p role="alert" className="text-sm text-red-500 dark:text-red-400 text-center">
              {genericError}
            </p>
          )}

          <Button type="submit" size="lg" loading={loading} className="w-full mt-1">
            {loading ? 'Criando conta…' : 'Criar conta'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Já tem uma conta?{' '}
          <Link
            href="/login"
            className="text-blue-600 dark:text-blue-400 font-medium hover:underline"
          >
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}
