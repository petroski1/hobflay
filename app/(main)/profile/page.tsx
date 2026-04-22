'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import { UserCircleIcon, PencilIcon, CheckIcon } from '@heroicons/react/24/outline'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(session?.user.name ?? '')
  const [loading, setLoading] = useState(false)

  if (!session) {
    redirect('/login')
  }

  async function handleSave() {
    if (!name.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      })
      if (!res.ok) throw new Error()
      await update({ user: { name: name.trim() } })
      setEditing(false)
      toast.success('Perfil atualizado!')
    } catch {
      toast.error('Erro ao atualizar perfil')
    } finally {
      setLoading(false)
    }
  }

  const user = session.user

  return (
    <div className="max-w-2xl mx-auto px-4 pt-24 pb-16">
      <h1 className="text-2xl font-bold mb-8">Meu Perfil</h1>

      <div className="bg-background-card rounded-2xl p-6 border border-gray-800">
        {/* Avatar */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
          <div className="flex-none">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name ?? 'Avatar'}
                width={96}
                height={96}
                className="rounded-full object-cover ring-2 ring-primary"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center">
                <span className="text-3xl font-bold text-primary">
                  {user.name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? 'U'}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold">{user.name ?? 'Usuário'}</h2>
            <p className="text-gray-400 text-sm">{user.email}</p>
            <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30 font-medium">
                {user.role === 'ADMIN' ? 'Administrador' : 'Usuário'}
              </span>
            </div>
          </div>
        </div>

        {/* Edit form */}
        <div className="space-y-4">
          <div>
            <Input
              id="name"
              label="Nome"
              value={editing ? name : (user.name ?? '')}
              onChange={(e) => setName(e.target.value)}
              disabled={!editing}
              placeholder="Seu nome"
            />
          </div>

          <div>
            <Input
              id="email"
              label="Email"
              value={user.email ?? ''}
              disabled
              placeholder="Seu email"
            />
            <p className="text-xs text-gray-500 mt-1">O email não pode ser alterado.</p>
          </div>

          <div className="flex gap-3 pt-2">
            {editing ? (
              <>
                <Button onClick={handleSave} loading={loading} size="md">
                  <CheckIcon className="w-4 h-4 mr-1.5" />
                  Salvar
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => { setEditing(false); setName(user.name ?? '') }}
                  size="md"
                >
                  Cancelar
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                onClick={() => { setEditing(true); setName(user.name ?? '') }}
                size="md"
              >
                <PencilIcon className="w-4 h-4 mr-1.5" />
                Editar Perfil
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Account info */}
      <div className="bg-background-card rounded-2xl p-6 border border-gray-800 mt-6">
        <h3 className="font-semibold mb-4 text-gray-300">Informações da Conta</h3>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Plano</dt>
            <dd className="text-white font-medium">Gratuito</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Status</dt>
            <dd className="text-green-400 font-medium">Ativo</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
