import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { HeartIcon } from '@heroicons/react/24/solid'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import MovieCard from '@/components/MovieCard'
import { getPosterUrl, TMDBMovie } from '@/lib/tmdb'

export const metadata: Metadata = { title: 'Meus Favoritos' }

export default async function FavoritesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: { movie: true },
    orderBy: { createdAt: 'desc' },
  })

  // Convert DB movies to TMDB-compatible shape for MovieCard
  const movies: TMDBMovie[] = favorites.map(({ movie }) => ({
    id: movie.tmdbId,
    title: movie.title,
    original_title: movie.originalTitle ?? movie.title,
    overview: movie.overview ?? '',
    poster_path: movie.posterPath,
    backdrop_path: movie.backdropPath,
    release_date: movie.releaseDate ?? '',
    vote_average: movie.rating ?? 0,
    vote_count: movie.voteCount ?? 0,
    popularity: movie.popularity ?? 0,
    genre_ids: movie.genreIds,
    original_language: movie.language ?? 'en',
    adult: movie.adult,
  }))

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <div className="flex items-center gap-3 mb-8">
        <HeartIcon className="w-7 h-7 text-primary" />
        <h1 className="text-2xl font-bold">Meus Favoritos</h1>
        <span className="text-sm text-gray-500">({favorites.length})</span>
      </div>

      {favorites.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-gray-500">
          <HeartIcon className="w-20 h-20 mb-4 opacity-20" />
          <p className="text-xl font-medium mb-2">Nenhum favorito ainda</p>
          <p className="text-sm text-gray-600 mb-6">Explore filmes e adicione-os aos seus favoritos.</p>
          <Link
            href="/search"
            className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-colors text-sm"
          >
            Explorar Filmes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} isFavorited={true} />
          ))}
        </div>
      )}
    </div>
  )
}
