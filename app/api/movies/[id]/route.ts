import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface Params { params: { id: string } }

export async function GET(_req: Request, { params }: Params) {
  const movie = await prisma.movie.findFirst({
    where: {
      OR: [
        { id: params.id },
        { tmdbId: parseInt(params.id) || 0 },
      ],
    },
  })

  if (!movie) return NextResponse.json({ error: 'Filme não encontrado' }, { status: 404 })
  return NextResponse.json({ movie })
}

const updateSchema = z.object({
  featured: z.boolean().optional(),
  videoUrl: z.string().url().optional().or(z.literal('')),
})

export async function PATCH(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const data = updateSchema.parse(body)

    const movie = await prisma.movie.update({
      where: { id: params.id },
      data,
    })

    return NextResponse.json({ movie })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  await prisma.movie.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
