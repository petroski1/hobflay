import { prisma } from '@/lib/prisma'

interface Props {
  searchParams: { page?: string }
}

export default async function AdminUsersPage({ searchParams }: Props) {
  const page = Math.max(1, parseInt(searchParams.page ?? '1') || 1)
  const limit = 20

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        subscription: true,
        _count: { select: { favorites: true, watchHistory: true } },
      },
    }),
    prisma.user.count(),
  ])

  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Usuários</h1>
        <span className="text-sm text-gray-500">{total} usuários</span>
      </div>

      <div className="bg-background-card rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-left">
              <th className="px-5 py-3 text-gray-400 font-medium">Usuário</th>
              <th className="px-5 py-3 text-gray-400 font-medium hidden lg:table-cell">Plano</th>
              <th className="px-5 py-3 text-gray-400 font-medium hidden md:table-cell">Favoritos</th>
              <th className="px-5 py-3 text-gray-400 font-medium">Role</th>
              <th className="px-5 py-3 text-gray-400 font-medium hidden md:table-cell">Cadastro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-surface/50 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm flex-none">
                      {user.name?.[0]?.toUpperCase() ?? user.email[0]?.toUpperCase() ?? 'U'}
                    </div>
                    <div>
                      <p className="font-medium">{user.name ?? '—'}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[180px]">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 hidden lg:table-cell">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-surface text-gray-400 font-medium">
                    {user.subscription?.plan ?? 'FREE'}
                  </span>
                </td>
                <td className="px-5 py-3 text-gray-400 hidden md:table-cell">
                  {user._count.favorites}
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      user.role === 'ADMIN'
                        ? 'bg-primary/20 text-primary border border-primary/30'
                        : 'bg-surface text-gray-400'
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-5 py-3 text-gray-500 text-xs hidden md:table-cell">
                  {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-2 mt-6">
          {page > 1 && (
            <a
              href={`/admin/users?page=${page - 1}`}
              className="px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-sm transition-colors"
            >
              ← Anterior
            </a>
          )}
          <span className="text-sm text-gray-400 px-3">
            Página {page} de {totalPages}
          </span>
          {page < totalPages && (
            <a
              href={`/admin/users?page=${page + 1}`}
              className="px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-sm transition-colors"
            >
              Próxima →
            </a>
          )}
        </div>
      )}
    </div>
  )
}
