import { prisma } from '@/lib/prisma'
import Image from 'next/image'
import Link from 'next/link'
import { getPosterUrl } from '@/lib/tmdb'
import { StarIcon } from '@heroicons/react/24/solid'
import { formatYear } from '@/lib/utils'

interface Props {
  searchParams: { page?: string; q?: string }
}

export default async function AdminMoviesPage({ searchParams }: Props) {
  const page = Math.max(1, parseInt(searchParams.page ?? '1') || 1)
  const limit = 20
  const q = searchParams.q ?? ''

  const where = q
    ? { title: { contains: q, mode: 'insensitive' as const } }
    : {}

  const [movies, total] = await Promise.all([
    prisma.movie.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.movie.count({ where }),
  ])

  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Filmes</h1>
        <span className="text-sm text-gray-500">{total} filmes no catálogo</span>
      </div>

      {/* Search */}
      <form className="mb-6">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por título..."
          className="bg-surface border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white w-72 focus:outline-none focus:border-primary placeholder-gray-500"
        />
      </form>

      {/* Table */}
      <div className="bg-background-card rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-left">
              <th className="px-5 py-3 text-gray-400 font-medium">Filme</th>
              <th className="px-5 py-3 text-gray-400 font-medium hidden md:table-cell">Ano</th>
              <th className="px-5 py-3 text-gray-400 font-medium hidden md:table-cell">Avaliação</th>
              <th className="px-5 py-3 text-gray-400 font-medium">Destaque</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {movies.map((movie) => (
              <tr key={movie.id} className="hover:bg-surface/50 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-12 flex-none rounded overflow-hidden bg-surface">
                      <Image
                        src={getPosterUrl(movie.posterPath, 'w92')}
                        alt={movie.title}
                        fill
                        className="object-cover"
                        sizes="32px"
                      />
                    </div>
                    <div>
                      <p className="font-medium line-clamp-1">{movie.title}</p>
                      <p className="text-xs text-gray-500">TMDB #{movie.tmdbId}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-400 hidden md:table-cell">
                  {formatYear(movie.releaseDate)}
                </td>
                <td className="px-5 py-3 hidden md:table-cell">
                  <span className="flex items-center gap-1 text-yellow-400 font-medium">
                    <StarIcon className="w-3.5 h-3.5" />
                    {movie.rating?.toFixed(1) ?? 'N/D'}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      movie.featured
                        ? 'bg-primary/20 text-primary border border-primary/30'
                        : 'bg-surface text-gray-500'
                    }`}
                  >
                    {movie.featured ? 'Sim' : 'Não'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2 mt-6">
          {page > 1 && (
            <Link
              href={`/admin/movies?page=${page - 1}${q ? `&q=${q}` : ''}`}
              className="px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-sm transition-colors"
            >
              ← Anterior
            </Link>
          )}
          <span className="text-sm text-gray-400 px-3">
            Página {page} de {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/admin/movies?page=${page + 1}${q ? `&q=${q}` : ''}`}
              className="px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-sm transition-colors"
            >
              Próxima →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
