import { unstable_cache } from 'next/cache'

const BASE_URL = 'https://api.themoviedb.org/3'
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'

function apiKey() {
  const key = process.env.TMDB_API_KEY
  if (!key) throw new Error('TMDB_API_KEY is not set')
  return key
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`)
  url.searchParams.set('api_key', apiKey())
  url.searchParams.set('language', 'pt-BR')
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)

  const res = await fetch(url.toString(), {
    next: { revalidate: 3600 }, // cache for 1 hour
  })

  if (!res.ok) {
    throw new Error(`TMDB fetch failed: ${res.status} ${res.statusText} — ${path}`)
  }

  return res.json() as Promise<T>
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TMDBMovie {
  id: number
  title: string
  original_title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  popularity: number
  genre_ids: number[]
  original_language: string
  adult: boolean
}

export interface TMDBMovieDetail extends TMDBMovie {
  runtime: number
  tagline: string
  genres: { id: number; name: string }[]
  production_companies: { id: number; name: string; logo_path: string | null }[]
  budget: number
  revenue: number
  status: string
  homepage: string
}

export interface TMDBCredits {
  cast: {
    id: number
    name: string
    character: string
    profile_path: string | null
    order: number
  }[]
  crew: {
    id: number
    name: string
    job: string
    department: string
    profile_path: string | null
  }[]
}

export interface TMDBVideo {
  id: string
  key: string
  name: string
  site: string
  type: string
  official: boolean
  published_at: string
}

export interface TMDBGenre {
  id: number
  name: string
}

interface PagedResponse<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}

// ─── Image helpers ─────────────────────────────────────────────────────────────

export type PosterSize = 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original'
export type BackdropSize = 'w300' | 'w780' | 'w1280' | 'original'
export type ProfileSize = 'w45' | 'w185' | 'h632' | 'original'

export function getPosterUrl(path: string | null, size: PosterSize = 'w500'): string {
  if (!path) return '/placeholder-poster.svg'
  return `${IMAGE_BASE_URL}/${size}${path}`
}

export function getBackdropUrl(path: string | null, size: BackdropSize = 'w1280'): string {
  if (!path) return '/placeholder-backdrop.svg'
  return `${IMAGE_BASE_URL}/${size}${path}`
}

export function getProfileUrl(path: string | null, size: ProfileSize = 'w185'): string {
  if (!path) return '/placeholder-profile.svg'
  return `${IMAGE_BASE_URL}/${size}${path}`
}

// ─── Cached API functions ──────────────────────────────────────────────────────

export const getTrending = unstable_cache(
  async (timeWindow: 'day' | 'week' = 'week') => {
    const data = await tmdbFetch<PagedResponse<TMDBMovie>>(
      `/trending/movie/${timeWindow}`
    )
    return data.results
  },
  ['tmdb-trending'],
  { revalidate: 3600 }
)

export const getPopular = unstable_cache(
  async (page = 1) => {
    const data = await tmdbFetch<PagedResponse<TMDBMovie>>('/movie/popular', {
      page: String(page),
    })
    return data
  },
  ['tmdb-popular'],
  { revalidate: 3600 }
)

export const getNowPlaying = unstable_cache(
  async (page = 1) => {
    const data = await tmdbFetch<PagedResponse<TMDBMovie>>('/movie/now_playing', {
      page: String(page),
    })
    return data.results
  },
  ['tmdb-now-playing'],
  { revalidate: 3600 }
)

export const getUpcoming = unstable_cache(
  async (page = 1) => {
    const data = await tmdbFetch<PagedResponse<TMDBMovie>>('/movie/upcoming', {
      page: String(page),
    })
    return data.results
  },
  ['tmdb-upcoming'],
  { revalidate: 3600 }
)

export const getTopRated = unstable_cache(
  async (page = 1) => {
    const data = await tmdbFetch<PagedResponse<TMDBMovie>>('/movie/top_rated', {
      page: String(page),
    })
    return data.results
  },
  ['tmdb-top-rated'],
  { revalidate: 3600 }
)

export const getMovieDetails = unstable_cache(
  async (id: number) => {
    return tmdbFetch<TMDBMovieDetail>(`/movie/${id}`)
  },
  ['tmdb-movie-detail'],
  { revalidate: 3600 }
)

export const getMovieCredits = unstable_cache(
  async (id: number) => {
    return tmdbFetch<TMDBCredits>(`/movie/${id}/credits`)
  },
  ['tmdb-movie-credits'],
  { revalidate: 86400 }
)

export const getMovieVideos = unstable_cache(
  async (id: number): Promise<TMDBVideo[]> => {
    const data = await tmdbFetch<{ results: TMDBVideo[] }>(`/movie/${id}/videos`)
    return data.results
  },
  ['tmdb-movie-videos'],
  { revalidate: 86400 }
)

export const getMovieSimilar = unstable_cache(
  async (id: number) => {
    const data = await tmdbFetch<PagedResponse<TMDBMovie>>(`/movie/${id}/similar`)
    return data.results.slice(0, 12)
  },
  ['tmdb-movie-similar'],
  { revalidate: 3600 }
)

export const getMoviesByGenre = unstable_cache(
  async (genreId: number, page = 1) => {
    const data = await tmdbFetch<PagedResponse<TMDBMovie>>('/discover/movie', {
      with_genres: String(genreId),
      sort_by: 'popularity.desc',
      page: String(page),
    })
    return data
  },
  ['tmdb-by-genre'],
  { revalidate: 3600 }
)

export const getGenres = unstable_cache(
  async (): Promise<TMDBGenre[]> => {
    const data = await tmdbFetch<{ genres: TMDBGenre[] }>('/genre/movie/list')
    return data.genres
  },
  ['tmdb-genres'],
  { revalidate: 86400 }
)

export async function searchMovies(query: string, page = 1) {
  if (!query.trim()) return { results: [], total_pages: 0, total_results: 0, page: 1 }
  return tmdbFetch<PagedResponse<TMDBMovie>>('/search/movie', {
    query: query.trim(),
    page: String(page),
    include_adult: 'false',
  })
}

export function getTrailerKey(videos: TMDBVideo[]): string | null {
  const trailer =
    videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube' && v.official) ||
    videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube') ||
    videos.find((v) => v.site === 'YouTube')
  return trailer?.key ?? null
}
