import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import {
  HomeIcon,
  FilmIcon,
  UsersIcon,
  ChartBarIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') redirect('/')

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-60 bg-background-card border-r border-gray-800 flex flex-col fixed top-0 bottom-0 left-0 z-40">
        <div className="p-6 border-b border-gray-800">
          <Link href="/" className="text-xl font-black text-primary">HOBFLAY</Link>
          <p className="text-xs text-gray-500 mt-0.5">Painel Admin</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { href: '/admin', label: 'Dashboard', icon: ChartBarIcon },
            { href: '/admin/movies', label: 'Filmes', icon: FilmIcon },
            { href: '/admin/users', label: 'Usuários', icon: UsersIcon },
          ].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-surface transition-colors"
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Voltar ao site
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-60 p-8">{children}</main>
    </div>
  )
}
