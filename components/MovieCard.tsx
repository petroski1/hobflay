'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { PlayIcon, StarIcon, HeartIcon, HeartIcon as HeartSolid } from '@heroicons/react/24/solid'
import { getPosterUrl, type TMDBMovie } from '@/lib/tmdb'
import { formatYear, formatRating, truncate, getRatingColor } from '@/lib/utils'
import { useSession } from 'next-auth/react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

interface MovieCardProps {
  movie: TMDBMovie
  isFavorited?: boolean
  onFavoriteToggle?: (movieId: number, isFav: boolean) => void
}

export default function MovieCard({ movie, isFavorited = false, onFavoriteToggle }: MovieCardProps) {
  const { data: session } = useSession()
  const [favorited, setFavorited] = useState(isFavorited)
  const [loading, setLoading] = useState(false)

  async function handleFavorite(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()

    if (!session) {
      toast.error('Faça login para adicionar favoritos')
      return
    }

    setLoading(true)
    try {
      const method = favorited ? 'DELETE' : 'POST'
      const res = await fetch('/api/favorites', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tmdbId: movie.id }),
      })

      if (!res.ok) throw new Error()

      setFavorited(!favorited)
      onFavoriteToggle?.(movie.id, !favorited)
      toast.success(favorited ? 'Removido dos favoritos' : 'Adicionado aos favoritos')
    } catch {
      toast.error('Erro ao atualizar favoritos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Link href={`/movie/${movie.id}`} className="group relative block">
      <div className="relative overflow-hidden rounded-lg bg-background-card aspect-[2/3]">
        {/* Poster */}
        <Image
          src={getPosterUrl(movie.poster_path)}
          alt={movie.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          sizes="(max-width: 640px) 150px, (max-width: 1024px) 180px, 200px"
        />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300 flex flex-col justify-end p-3">
          {/* Play button */}
          <div className="flex items-center justify-center absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30 transition-colors">
              <PlayIcon className="w-8 h-8 text-white" />
            </div>
          </div>

          {/* Movie info */}
          <div className="translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <h3 className="text-white font-semibold text-sm leading-tight line-clamp-2 mb-1">
              {movie.title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-gray-300">
              <span className={cn('flex items-center gap-0.5 font-semibold', getRatingColor(movie.vote_average))}>
                <StarIcon className="w-3 h-3" />
                {formatRating(movie.vote_average)}
              </span>
              <span>·</span>
              <span>{formatYear(movie.release_date)}</span>
            </div>
          </div>
        </div>

        {/* Favorite button */}
        <button
          onClick={handleFavorite}
          disabled={loading}
          className={cn(
            'absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-sm transition-all duration-200',
            'opacity-0 group-hover:opacity-100',
            favorited
              ? 'bg-primary/90 text-white'
              : 'bg-black/50 text-gray-300 hover:text-white hover:bg-black/70'
          )}
          aria-label={favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <HeartIcon className="w-4 h-4" />
        </button>

        {/* Rating badge */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1">
          <StarIcon className="w-3 h-3 text-yellow-400" />
          <span className="text-xs font-semibold text-white">{formatRating(movie.vote_average)}</span>
        </div>
      </div>

      {/* Title below card (visible on mobile) */}
      <div className="mt-2 sm:hidden">
        <p className="text-xs font-medium text-gray-300 line-clamp-1">{movie.title}</p>
      </div>
    </Link>
  )
}
