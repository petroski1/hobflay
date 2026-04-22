import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getMovieDetails } from '@/lib/tmdb'

const bodySchema = z.object({ tmdbId: z.number().int().positive() })

async function ensureMovieExists(tmdbId: number) {
  const existing = await prisma.movie.findUnique({ where: { tmdbId } })
  if (existing) return existing

  const tmdb = await getMovieDetails(tmdbId)
  return prisma.movie.create({
    data: {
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
  })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: { movie: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ favorites })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  try {
    const body = await req.json()
    const { tmdbId } = bodySchema.parse(body)

    const movie = await ensureMovieExists(tmdbId)

    const existing = await prisma.favorite.findUnique({
      where: { userId_movieId: { userId: session.user.id, movieId: movie.id } },
    })
    if (existing) return NextResponse.json({ error: 'Já está nos favoritos' }, { status: 409 })

    const favorite = await prisma.favorite.create({
      data: { userId: session.user.id, movieId: movie.id },
    })

    return NextResponse.json({ favorite }, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
    }
    console.error('[favorites POST]', err)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  try {
    const body = await req.json()
    const { tmdbId } = bodySchema.parse(body)

    const movie = await prisma.movie.findUnique({ where: { tmdbId } })
    if (!movie) return NextResponse.json({ error: 'Filme não encontrado' }, { status: 404 })

    await prisma.favorite.deleteMany({
      where: { userId: session.user.id, movieId: movie.id },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
    }
    console.error('[favorites DELETE]', err)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
