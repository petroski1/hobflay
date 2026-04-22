'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { PlayIcon, InformationCircleIcon, StarIcon } from '@heroicons/react/24/solid'
import { getBackdropUrl, getPosterUrl, type TMDBMovie } from '@/lib/tmdb'
import { formatYear, truncate } from '@/lib/utils'

interface HeroProps {
  movies: TMDBMovie[]
}

export default function Hero({ movies }: HeroProps) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % Math.min(movies.length, 5))
    }, 8000)
    return () => clearInterval(interval)
  }, [movies.length])

  if (!movies.length) return null

  const movie = movies[current]

  return (
    <section className="relative w-full h-[85vh] min-h-[500px] max-h-[800px]">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          key={movie.id}
          src={getBackdropUrl(movie.backdrop_path, 'original')}
          alt={movie.title}
          fill
          priority
          className="object-cover object-center animate-fade-in"
          sizes="100vw"
        />
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-xl animate-slide-up">
            {/* Genre pill */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold text-primary uppercase tracking-widest">
                Em Destaque
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-3 drop-shadow-2xl">
              {movie.title}
            </h1>

            {/* Meta */}
            <div className="flex items-center gap-3 text-sm text-gray-300 mb-4">
              <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                <StarIcon className="w-4 h-4" />
                {movie.vote_average.toFixed(1)}
              </span>
              <span>·</span>
              <span>{formatYear(movie.release_date)}</span>
              <span>·</span>
              <span className="uppercase text-xs border border-gray-500 px-1.5 py-0.5 rounded">
                {movie.original_language}
              </span>
            </div>

            {/* Overview */}
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6 max-w-md">
              {truncate(movie.overview, 180)}
            </p>

            {/* Buttons */}
            <div className="flex items-center gap-3">
              <Link
                href={`/movie/${movie.id}`}
                className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-bold hover:bg-gray-200 transition-colors text-sm"
              >
                <PlayIcon className="w-5 h-5" />
                Assistir
              </Link>
              <Link
                href={`/movie/${movie.id}`}
                className="flex items-center gap-2 bg-gray-600/80 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors text-sm backdrop-blur-sm"
              >
                <InformationCircleIcon className="w-5 h-5" />
                Mais Info
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {movies.slice(0, 5).map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1 rounded-full transition-all duration-300 ${
              i === current ? 'w-8 bg-primary' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  )
}
