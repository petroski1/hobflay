import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundImage: 'url(https://image.tmdb.org/t/p/original/rqbCbjB19amtOtFQbb3K2lgm2zv.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Logo */}
      <header className="relative z-10 p-6">
        <Link href="/" className="text-2xl font-black text-primary tracking-tight">
          HOBFLAY
        </Link>
      </header>

      {/* Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        {children}
      </div>

      <footer className="relative z-10 p-4 text-center">
        <p className="text-xs text-gray-500">© {new Date().getFullYear()} Hobflay</p>
      </footer>
    </div>
  )
}
