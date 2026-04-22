import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getTrending, getPopular, getTopRated, getMovieDetails } from '@/lib/tmdb'

// Protect with a secret token
function isAuthorized(req: Request): boolean {
  const authHeader = req.headers.get('authorization')
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return authHeader === `Bearer ${secret}`
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    const [trending, popular, topRated] = await Promise.all([
      getTrending('week'),
      getPopular().then((d) => d.results),
      getTopRated(),
    ])

    const allMovies = [
      ...trending,
      ...popular,
      ...topRated,
    ]

    // Deduplicate by TMDB ID
    const unique = Array.from(new Map(allMovies.map((m) => [m.id, m])).values())
    const tmdbIds = unique.map((m) => m.id)

    // Find which ones aren't in the DB yet
    const existing = await prisma.movie.findMany({
      where: { tmdbId: { in: tmdbIds } },
      select: { tmdbId: true },
    })
    const existingIds = new Set(existing.map((m) => m.tmdbId))
    const newIds = tmdbIds.filter((id) => !existingIds.has(id))

    let created = 0
    let updated = 0

    // Fetch full details for new movies (in batches of 5)
    for (let i = 0; i < newIds.length; i += 5) {
      const batch = newIds.slice(i, i + 5)
      const details = await Promise.allSettled(batch.map((id) => getMovieDetails(id)))

      for (const result of details) {
        if (result.status !== 'fulfilled') continue
        const tmdb = result.value

        await prisma.movie.upsert({
          where: { tmdbId: tmdb.id },
          create: {
            tmdbId: tmdb.id,
            title: tmdb.title,
            originalTitle: tmdb.original_title,
            overview: tmdb.overview,
            posterPath: tmdb.poster_path,
            backdropPath: tmdb.backdrop_path,
            releaseDate: tmdb.release_date,
            rating: tmdb.vote_average,
            voteCount: tmdb.vote_count,
            popularity: tmdb.popularity,
            genres: tmdb.genres.map((g) => g.name),
            genreIds: tmdb.genres.map((g) => g.id),
            runtime: tmdb.runtime,
            tagline: tmdb.tagline,
            language: tmdb.original_language,
            adult: tmdb.adult,
          },
          update: {
            rating: tmdb.vote_average,
            voteCount: tmdb.vote_count,
            popularity: tmdb.popularity,
          },
        })
        created++
      }
    }

    // Update ratings for existing movies
    for (const movie of unique.filter((m) => existingIds.has(m.id))) {
      await prisma.movie.update({
        where: { tmdbId: movie.id },
        data: {
          rating: movie.vote_average,
          voteCount: movie.vote_count,
          popularity: movie.popularity,
        },
      })
      updated++
    }

    return NextResponse.json({
      success: true,
      stats: { processed: unique.length, created, updated },
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[cron update-catalog]', err)
    return NextResponse.json({ error: 'Erro ao atualizar catálogo' }, { status: 500 })
  }
}
