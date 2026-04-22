'use client'

import { useState } from 'react'
import { HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

interface FavoriteButtonProps {
  tmdbId: number
  initialFavorited?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function FavoriteButton({
  tmdbId,
  initialFavorited = false,
  size = 'md',
  className,
}: FavoriteButtonProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [favorited, setFavorited] = useState(initialFavorited)
  const [loading, setLoading] = useState(false)

  const iconSize = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-6 h-6' }[size]
  const btnSize = { sm: 'p-2', md: 'p-2.5', lg: 'p-3' }[size]

  async function toggle() {
    if (!session) {
      toast.error('Faça login para adicionar favoritos')
      router.push('/login')
      return
    }

    setLoading(true)
    try {
      const method = favorited ? 'DELETE' : 'POST'
      const res = await fetch('/api/favorites', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tmdbId }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro desconhecido')
      }

      setFavorited(!favorited)
      toast.success(favorited ? 'Removido dos favoritos' : 'Adicionado aos favoritos ❤️')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar favoritos'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      className={cn(
        btnSize,
        'rounded-full border transition-all duration-200',
        favorited
          ? 'bg-primary border-primary text-white hover:bg-primary-dark'
          : 'bg-surface/80 border-gray-600 text-gray-300 hover:text-white hover:border-gray-400',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
    >
      {favorited ? (
        <HeartSolid className={iconSize} />
      ) : (
        <HeartIcon className={iconSize} />
      )}
    </button>
  )
}
