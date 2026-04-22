'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon, ArrowRightIcon } from '@heroicons/react/24/outline'
import MovieCard from './MovieCard'
import type { TMDBMovie } from '@/lib/tmdb'

interface MovieSectionProps {
  title: string
  movies: TMDBMovie[]
  viewAllHref?: string
}

export default function MovieSection({ title, movies, viewAllHref }: MovieSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  function scroll(direction: 'left' | 'right') {
    if (!scrollRef.current) return
    const amount = scrollRef.current.clientWidth * 0.8
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    })
  }

  if (!movies.length) return null

  return (
    <section className="py-6">
      {/* Section header */}
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6 lg:px-8">
        <h2 className="text-lg sm:text-xl font-bold text-white">{title}</h2>
        <div className="flex items-center gap-2">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="text-sm text-gray-400 hover:text-primary flex items-center gap-1 transition-colors"
            >
              Ver todos
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          )}
          {/* Scroll buttons (desktop) */}
          <div className="hidden sm:flex gap-1 ml-2">
            <button
              onClick={() => scroll('left')}
              className="p-1.5 rounded-full bg-surface hover:bg-surface-hover text-gray-400 hover:text-white transition-colors"
              aria-label="Scroll esquerda"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-1.5 rounded-full bg-surface hover:bg-surface-hover text-gray-400 hover:text-white transition-colors"
              aria-label="Scroll direita"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scroll-container pb-2 px-4 sm:px-6 lg:px-8 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none' }}
      >
        {movies.map((movie) => (
          <div
            key={movie.id}
            className="flex-none w-[140px] sm:w-[160px] md:w-[180px] snap-start"
          >
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </section>
  )
}
