import { prisma } from '@/lib/prisma'
import { FilmIcon, UsersIcon, HeartIcon, EyeIcon } from '@heroicons/react/24/outline'

async function getStats() {
  const [movieCount, userCount, favoriteCount, watchCount] = await Promise.all([
    prisma.movie.count(),
    prisma.user.count(),
    prisma.favorite.count(),
    prisma.watchHistory.count(),
  ])
  return { movieCount, userCount, favoriteCount, watchCount }
}

async function getRecentMovies() {
  return prisma.movie.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: { id: true, title: true, rating: true, releaseDate: true, createdAt: true },
  })
}

async function getRecentUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  })
}

export default async function AdminPage() {
  const [stats, recentMovies, recentUsers] = await Promise.all([
    getStats(),
    getRecentMovies(),
    getRecentUsers(),
  ])

  const cards = [
    { label: 'Filmes no Catálogo', value: stats.movieCount, icon: FilmIcon, color: 'text-blue-400' },
    { label: 'Usuários Cadastrados', value: stats.userCount, icon: UsersIcon, color: 'text-green-400' },
    { label: 'Favoritos', value: stats.favoriteCount, icon: HeartIcon, color: 'text-red-400' },
    { label: 'Histórico de Visualização', value: stats.watchCount, icon: EyeIcon, color: 'text-purple-400' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-background-card rounded-xl p-5 border border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-400">{label}</p>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-3xl font-bold">{value.toLocaleString('pt-BR')}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent movies */}
        <div className="bg-background-card rounded-xl border border-gray-800">
          <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
            <h2 className="font-semibold">Filmes Recentes</h2>
            <span className="text-xs text-gray-500">{stats.movieCount} total</span>
          </div>
          <div className="divide-y divide-gray-800">
            {recentMovies.map((movie) => (
              <div key={movie.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium line-clamp-1">{movie.title}</p>
                  <p className="text-xs text-gray-500">
                    {movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/D'}
                  </p>
                </div>
                <span className="text-sm text-yellow-400 font-medium">
                  {movie.rating?.toFixed(1) ?? 'N/D'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent users */}
        <div className="bg-background-card rounded-xl border border-gray-800">
          <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
            <h2 className="font-semibold">Usuários Recentes</h2>
            <span className="text-xs text-gray-500">{stats.userCount} total</span>
          </div>
          <div className="divide-y divide-gray-800">
            {recentUsers.map((user) => (
              <div key={user.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{user.name ?? 'Sem nome'}</p>
                  <p className="text-xs text-gray-500 truncate max-w-[200px]">{user.email}</p>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    user.role === 'ADMIN'
                      ? 'bg-primary/20 text-primary'
                      : 'bg-surface text-gray-400'
                  }`}
                >
                  {user.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cron section */}
      <div className="bg-background-card rounded-xl border border-gray-800 mt-6 p-5">
        <h2 className="font-semibold mb-2">Atualização do Catálogo</h2>
        <p className="text-sm text-gray-400 mb-4">
          Execute o cron job para sincronizar o catálogo com a TMDB API. Configure uma chamada
          automática diária para{' '}
          <code className="text-primary bg-black/40 px-1.5 py-0.5 rounded text-xs">
            GET /api/cron/update-catalog
          </code>{' '}
          com o header{' '}
          <code className="text-primary bg-black/40 px-1.5 py-0.5 rounded text-xs">
            Authorization: Bearer {'{CRON_SECRET}'}
          </code>
          .
        </p>
        <div className="bg-black/40 rounded-lg p-3 font-mono text-xs text-green-400 overflow-x-auto">
          {'# Exemplo com cURL:\ncurl -H "Authorization: Bearer $CRON_SECRET" \\\n  https://seu-dominio.com/api/cron/update-catalog'}
        </div>
      </div>
    </div>
  )
}
