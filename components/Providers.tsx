'use client'

import { SessionProvider } from 'next-auth/react'
import { Toaster } from 'react-hot-toast'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#222',
            color: '#fff',
            border: '1px solid #333',
          },
          success: { iconTheme: { primary: '#E50914', secondary: '#fff' } },
        }}
      />
    </SessionProvider>
  )
}
