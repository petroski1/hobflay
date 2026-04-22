'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import {
  MagnifyingGlassIcon,
  BellIcon,
  UserCircleIcon,
  ChevronDownIcon,
  HeartIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  FilmIcon,
} from '@heroicons/react/24/outline'
import { cn } from '@/lib/utils'

export default function Navbar() {
  const { data: session } = useSession()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus()
  }, [searchOpen])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setSearchOpen(false)
    }
  }

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-background/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'
      )}
    >
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="text-2xl font-black text-primary tracking-tight group-hover:text-primary-light transition-colors">
                HOBFLAY
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm text-gray-300 hover:text-white transition-colors">
                Início
              </Link>
              <Link href="/search?genre=28" className="text-sm text-gray-300 hover:text-white transition-colors">
                Ação
              </Link>
              <Link href="/search?genre=35" className="text-sm text-gray-300 hover:text-white transition-colors">
                Comédia
              </Link>
              <Link href="/search?genre=18" className="text-sm text-gray-300 hover:text-white transition-colors">
                Drama
              </Link>
              <Link href="/search?genre=27" className="text-sm text-gray-300 hover:text-white transition-colors">
                Terror
              </Link>
            </nav>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              {searchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center">
                  <input
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar filmes..."
                    className="bg-background/90 border border-gray-600 text-white text-sm px-4 py-1.5 rounded-full w-56 focus:outline-none focus:border-primary"
                    onBlur={() => !searchQuery && setSearchOpen(false)}
                  />
                  <button type="submit" className="absolute right-3 text-gray-400 hover:text-white">
                    <MagnifyingGlassIcon className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="p-2 text-gray-300 hover:text-white transition-colors"
                  aria-label="Buscar"
                >
                  <MagnifyingGlassIcon className="w-5 h-5" />
                </button>
              )}
            </div>

            {session ? (
              <>
                {/* Notifications */}
                <button className="p-2 text-gray-300 hover:text-white transition-colors hidden sm:block" aria-label="Notificações">
                  <BellIcon className="w-5 h-5" />
                </button>

                {/* User menu */}
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 p-1 rounded-lg hover:bg-surface transition-colors"
                  >
                    {session.user.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name ?? 'Avatar'}
                        width={32}
                        height={32}
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold">
                        {session.user.name?.[0]?.toUpperCase() ?? 'U'}
                      </div>
                    )}
                    <ChevronDownIcon
                      className={cn('w-4 h-4 text-gray-400 transition-transform hidden sm:block', menuOpen && 'rotate-180')}
                    />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-background-elevated border border-gray-700 rounded-xl shadow-2xl py-1 animate-slide-up">
                      <div className="px-4 py-3 border-b border-gray-700">
                        <p className="text-sm font-medium truncate">{session.user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{session.user.email}</p>
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-surface transition-colors"
                      >
                        <UserCircleIcon className="w-4 h-4" />
                        Meu Perfil
                      </Link>
                      <Link
                        href="/favorites"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-surface transition-colors"
                      >
                        <HeartIcon className="w-4 h-4" />
                        Favoritos
                      </Link>
                      {session.user.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-surface transition-colors"
                        >
                          <FilmIcon className="w-4 h-4" />
                          Administração
                        </Link>
                      )}
                      <button
                        onClick={() => { setMenuOpen(false); signOut({ callbackUrl: '/' }) }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-surface transition-colors border-t border-gray-700 mt-1"
                      >
                        <ArrowRightOnRectangleIcon className="w-4 h-4" />
                        Sair
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-sm text-gray-300 hover:text-white transition-colors px-3 py-1.5"
                >
                  Entrar
                </Link>
                <Link
                  href="/register"
                  className="text-sm bg-primary hover:bg-primary-dark text-white px-4 py-1.5 rounded-lg font-medium transition-colors"
                >
                  Cadastrar
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
