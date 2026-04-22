import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1') || 1)
  const limit = Math.min(50, parseInt(searchParams.get('limit') ?? '20') || 20)
  const featured = searchParams.get('featured') === 'true'

  const where = featured ? { featured: true } : {}

  const [movies, total] = await Promise.all([
    prisma.movie.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { rating: 'desc' },
    }),
    prisma.movie.count({ where }),
  ])

  return NextResponse.json({
    movies,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}
