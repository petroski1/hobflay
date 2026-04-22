import { Suspense } from 'react'
import type { Metadata } from 'next'
import {
  searchMovies,
  getMoviesByGenre,
  getTrending,
  getPopular,
  getTopRated,
  getUpcoming,
  getNowPlaying,
  getGenres,
} from '@/lib/tmdb'
import MovieCard from '@/components/MovieCard'
import { MovieCardSkeleton } from '@/components/ui/Skeleton'
import Link from 'next/link'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'

interface Props {
  searchParams: {
    q?: string
    genre?: string
    filter?: string
    page?: string
  }
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  if (searchParams.q) return { title: `Busca: "${searchParams.q}"` }
  return { title: 'Explorar Filmes' }
}

const FILTER_LABELS: Record<string, string> = {
  trending: 'Em Alta',
  popular: 'Populares',
  top_rated: 'Mais Bem Avaliados',
  upcoming: 'Em Breve',
  now_playing: 'Em Cartaz',
}

async function SearchResults({ searchParams }: Props) {
  const { q, genre, filter, page = '1' } = searchParams
  const pageNum = Math.max(1, parseInt(page) || 1)

  let movies: { id: number; title: string; poster_path: string | null; backdrop_path: string | null; release_date: string; vote_average: number; vote_count: number; popularity: number; genre_ids: number[]; overview: string; original_language: string; original_title: string; adult: boolean }[] = []
  let title = 'Explorar Filmes'
  let totalPages = 1

  if (q) {
    const data = await searchMovies(q, pageNum)
    movies = data.results
    totalPages = data.total_pages
    title = `Resultados para "${q}" (${data.total_results})`
  } else if (genre) {
    const data = await getMoviesByGenre(Number(genre), pageNum)
    movies = data.results
    totalPages = data.total_pages
    const genres = await getGenres()
    const genreName = genres.find((g) => g.id === Number(genre))?.name ?? 'Gênero'
    title = genreName
  } else if (filter) {
    switch (filter) {
      case 'trending': {
        const data = await getTrending('week')
        movies = data
        title = 'Em Alta'
        break
      }
      case 'popular': {
        const data = await getPopular(pageNum)
        movies = data.results
        totalPages = data.total_pages
        title = 'Populares'
        break
      }
      case 'top_rated': {
        const data = await getTopRated(pageNum)
        movies = data
        title = 'Mais Bem Avaliados'
        break
      }
      case 'upcoming': {
        const data = await getUpcoming(pageNum)
        movies = data
        title = 'Em Breve'
        break
      }
      case 'now_playing': {
        const data = await getNowPlaying(pageNum)
        movies = data
        title = 'Em Cartaz'
        break
      }
    }
  } else {
    const data = await getPopular(pageNum)
    movies = data.results
    totalPages = data.total_pages
    title = 'Todos os Filmes'
  }

  const buildPageUrl = (p: number) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (genre) params.set('genre', genre)
    if (filter) params.set('filter', filter)
    params.set('page', String(p))
    return `/search?${params.toString()}`
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{title}</h1>

      {movies.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-gray-500">
          <MagnifyingGlassIcon className="w-16 h-16 mb-4 opacity-40" />
          <p className="text-lg font-medium">Nenhum filme encontrado</p>
          {q && <p className="text-sm mt-1">Tente buscar por outro termo.</p>}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {pageNum > 1 && (
                <Link
                  href={buildPageUrl(pageNum - 1)}
                  className="px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-sm transition-colors"
                >
                  ← Anterior
                </Link>
              )}
              <span className="text-sm text-gray-400 px-3">
                Página {pageNum} de {Math.min(totalPages, 500)}
              </span>
              {pageNum < Math.min(totalPages, 500) && (
                <Link
                  href={buildPageUrl(pageNum + 1)}
                  className="px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-sm transition-colors"
                >
                  Próxima →
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      {/* Genre quick links */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { label: 'Tudo', href: '/search' },
          { label: 'Em Alta', href: '/search?filter=trending' },
          { label: 'Populares', href: '/search?filter=popular' },
          { label: 'Ação', href: '/search?genre=28' },
          { label: 'Comédia', href: '/search?genre=35' },
          { label: 'Drama', href: '/search?genre=18' },
          { label: 'Terror', href: '/search?genre=27' },
          { label: 'Ficção Científica', href: '/search?genre=878' },
          { label: 'Animação', href: '/search?genre=16' },
          { label: 'Thriller', href: '/search?genre=53' },
          { label: 'Romance', href: '/search?genre=10749' },
          { label: 'Documentário', href: '/search?genre=99' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-sm px-3 py-1.5 rounded-full bg-surface hover:bg-surface-hover border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
            {Array.from({ length: 21 }).map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
