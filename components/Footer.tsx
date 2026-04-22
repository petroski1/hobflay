import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-background border-t border-gray-800 mt-16">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-black text-primary mb-4">HOBFLAY</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Sua plataforma de streaming favorita com os melhores filmes do cinema mundial.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Navegar</h4>
            <ul className="space-y-2">
              {[
                { label: 'Início', href: '/' },
                { label: 'Em Alta', href: '/search?trending=true' },
                { label: 'Lançamentos', href: '/search?filter=upcoming' },
                { label: 'Mais Bem Avaliados', href: '/search?filter=top_rated' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Gêneros</h4>
            <ul className="space-y-2">
              {[
                { label: 'Ação', href: '/search?genre=28' },
                { label: 'Comédia', href: '/search?genre=35' },
                { label: 'Drama', href: '/search?genre=18' },
                { label: 'Terror', href: '/search?genre=27' },
                { label: 'Ficção Científica', href: '/search?genre=878' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Conta</h4>
            <ul className="space-y-2">
              {[
                { label: 'Meu Perfil', href: '/profile' },
                { label: 'Favoritos', href: '/favorites' },
                { label: 'Entrar', href: '/login' },
                { label: 'Cadastrar', href: '/register' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Hobflay. Dados de filmes fornecidos pelo{' '}
            <a
              href="https://www.themoviedb.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors"
            >
              TMDB
            </a>
            .
          </p>
          <p className="text-xs text-gray-600">Este produto usa a API do TMDB mas não é endossado pelo TMDB.</p>
        </div>
      </div>
    </footer>
  )
}
