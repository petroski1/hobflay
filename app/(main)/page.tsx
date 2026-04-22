import { Suspense } from 'react'
import Hero from '@/components/Hero'
import MovieSection from '@/components/MovieSection'
import { HeroSkeleton, MovieSectionSkeleton } from '@/components/ui/Skeleton'
import {
  getTrending,
  getPopular,
  getNowPlaying,
  getUpcoming,
  getTopRated,
  getMoviesByGenre,
} from '@/lib/tmdb'

export const revalidate = 3600

async function HeroSection() {
  const movies = await getTrending('week')
  return <Hero movies={movies} />
}

async function TrendingSection() {
  const movies = await getTrending('day')
  return (
    <MovieSection title="Em Alta Hoje" movies={movies} viewAllHref="/search?filter=trending" />
  )
}

async function PopularSection() {
  const data = await getPopular()
  return (
    <MovieSection title="Populares" movies={data.results} viewAllHref="/search?filter=popular" />
  )
}

async function NowPlayingSection() {
  const movies = await getNowPlaying()
  return (
    <MovieSection title="Em Cartaz" movies={movies} viewAllHref="/search?filter=now_playing" />
  )
}

async function UpcomingSection() {
  const movies = await getUpcoming()
  return (
    <MovieSection title="Em Breve" movies={movies} viewAllHref="/search?filter=upcoming" />
  )
}

async function TopRatedSection() {
  const movies = await getTopRated()
  return (
    <MovieSection title="Mais Bem Avaliados" movies={movies} viewAllHref="/search?filter=top_rated" />
  )
}

async function ActionSection() {
  const data = await getMoviesByGenre(28) // Action
  return (
    <MovieSection title="Ação" movies={data.results} viewAllHref="/search?genre=28" />
  )
}

async function SciFiSection() {
  const data = await getMoviesByGenre(878) // Sci-Fi
  return (
    <MovieSection title="Ficção Científica" movies={data.results} viewAllHref="/search?genre=878" />
  )
}

export default function HomePage() {
  return (
    <div className="pb-10">
      <Suspense fallback={<HeroSkeleton />}>
        <HeroSection />
      </Suspense>

      <div className="max-w-screen-2xl mx-auto">
        <Suspense fallback={<MovieSectionSkeleton title="Em Alta Hoje" />}>
          <TrendingSection />
        </Suspense>

        <Suspense fallback={<MovieSectionSkeleton title="Populares" />}>
          <PopularSection />
        </Suspense>

        <Suspense fallback={<MovieSectionSkeleton title="Em Cartaz" />}>
          <NowPlayingSection />
        </Suspense>

        <Suspense fallback={<MovieSectionSkeleton title="Mais Bem Avaliados" />}>
          <TopRatedSection />
        </Suspense>

        <Suspense fallback={<MovieSectionSkeleton title="Ação" />}>
          <ActionSection />
        </Suspense>

        <Suspense fallback={<MovieSectionSkeleton title="Em Breve" />}>
          <UpcomingSection />
        </Suspense>

        <Suspense fallback={<MovieSectionSkeleton title="Ficção Científica" />}>
          <SciFiSection />
        </Suspense>
      </div>
    </div>
  )
}
