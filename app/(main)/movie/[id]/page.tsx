import { notFound } from 'next/navigation'
import Image from 'next/image'
import type { Metadata } from 'next'
import { StarIcon, ClockIcon, CalendarIcon, LanguageIcon } from '@heroicons/react/24/solid'
import {
  getMovieDetails,
  getMovieCredits,
  getMovieVideos,
  getMovieSimilar,
  getBackdropUrl,
  getPosterUrl,
  getProfileUrl,
  getTrailerKey,
} from '@/lib/tmdb'
import VideoPlayer from '@/components/VideoPlayer'
import MovieSection from '@/components/MovieSection'
import FavoriteButton from '@/components/FavoriteButton'
import { formatYear, formatRuntime, formatDate, getRatingColor } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const movie = await getMovieDetails(Number(params.id))
    return {
      title: movie.title,
      description: movie.overview?.slice(0, 155),
      openGraph: {
        images: movie.backdrop_path
          ? [getBackdropUrl(movie.backdrop_path, 'w1280')]
          : undefined,
      },
    }
  } catch {
    return { title: 'Filme não encontrado' }
  }
}

export default async function MoviePage({ params }: Props) {
  const id = Number(params.id)
  if (isNaN(id)) notFound()

  const [movie, credits, videos, similar] = await Promise.all([
    getMovieDetails(id).catch(() => null),
    getMovieCredits(id).catch(() => ({ cast: [], crew: [] })),
    getMovieVideos(id).catch(() => []),
    getMovieSimilar(id).catch(() => []),
  ])

  if (!movie) notFound()

  const trailerKey = getTrailerKey(videos)
  const director = credits.crew.find((c) => c.job === 'Director')
  const topCast = credits.cast.slice(0, 8)

  return (
    <div className="min-h-screen">
      {/* Backdrop */}
      <div className="relative h-[50vh] sm:h-[60vh] overflow-hidden">
        <Image
          src={getBackdropUrl(movie.backdrop_path, 'original')}
          alt={movie.title}
          fill
          priority
          className="object-cover object-top"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>

      {/* Content */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10 pb-16">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Poster */}
          <div className="hidden lg:block flex-none">
            <div className="relative w-56 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10">
              <Image
                src={getPosterUrl(movie.poster_path, 'w500')}
                alt={movie.title}
                fill
                className="object-cover"
                sizes="224px"
              />
            </div>
          </div>

          {/* Main info */}
          <div className="flex-1 min-w-0">
            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-3">
              {movie.genres.map((g) => (
                <span
                  key={g.id}
                  className="text-xs font-medium bg-surface px-2.5 py-1 rounded-full text-gray-300 border border-gray-700"
                >
                  {g.name}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-2 leading-tight">
              {movie.title}
            </h1>
            {movie.tagline && (
              <p className="text-gray-400 italic text-lg mb-4">"{movie.tagline}"</p>
            )}

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-4 mb-6 text-sm">
              <span className={cn('flex items-center gap-1.5 font-bold text-lg', getRatingColor(movie.vote_average))}>
                <StarIcon className="w-5 h-5" />
                {movie.vote_average.toFixed(1)}
                <span className="text-gray-500 font-normal text-xs">({movie.vote_count.toLocaleString()})</span>
              </span>
              <span className="flex items-center gap-1.5 text-gray-400">
                <CalendarIcon className="w-4 h-4" />
                {formatDate(movie.release_date)}
              </span>
              {movie.runtime > 0 && (
                <span className="flex items-center gap-1.5 text-gray-400">
                  <ClockIcon className="w-4 h-4" />
                  {formatRuntime(movie.runtime)}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-gray-400">
                <LanguageIcon className="w-4 h-4" />
                {movie.original_language.toUpperCase()}
              </span>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 mb-6">
              {trailerKey && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailerKey}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-bold hover:bg-gray-200 transition-colors text-sm"
                >
                  ▶ Assistir Trailer
                </a>
              )}
              <FavoriteButton tmdbId={movie.id} size="lg" />
            </div>

            {/* Overview */}
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Sinopse</h2>
              <p className="text-gray-300 leading-relaxed">{movie.overview || 'Sinopse não disponível.'}</p>
            </div>

            {/* Director */}
            {director && (
              <p className="text-sm text-gray-400 mb-4">
                <span className="text-white font-semibold">Direção: </span>
                {director.name}
              </p>
            )}
          </div>
        </div>

        {/* Trailer */}
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4">Trailer</h2>
          <div className="max-w-3xl">
            <VideoPlayer
              trailerKey={trailerKey}
              backdropPath={movie.backdrop_path}
              title={movie.title}
            />
          </div>
        </div>

        {/* Cast */}
        {topCast.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-4">Elenco Principal</h2>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
              {topCast.map((actor) => (
                <div key={actor.id} className="text-center">
                  <div className="relative aspect-square rounded-full overflow-hidden bg-surface mb-2 mx-auto w-16 sm:w-20">
                    <Image
                      src={getProfileUrl(actor.profile_path)}
                      alt={actor.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <p className="text-xs font-medium text-white line-clamp-1">{actor.name}</p>
                  <p className="text-xs text-gray-500 line-clamp-1">{actor.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar movies */}
        {similar.length > 0 && (
          <div className="mt-10">
            <MovieSection title="Filmes Similares" movies={similar} />
          </div>
        )}
      </div>
    </div>
  )
}
