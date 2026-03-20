'use client'

import type { ReactNode } from 'react'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { RoomsProvider } from '@/contexts/RoomsContext'
import { Navbar } from '@/components/ui/Navbar'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <RoomsProvider>
          <Navbar />
          {children}
        </RoomsProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}
