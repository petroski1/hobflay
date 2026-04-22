import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-8xl font-black text-primary mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-3">Página não encontrada</h2>
      <p className="text-gray-400 mb-8 max-w-sm">
        Essa página não existe ou foi removida. Que tal voltar para a tela inicial?
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-colors"
      >
        Voltar ao Início
      </Link>
    </div>
  )
}
