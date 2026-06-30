'use client'

import { DashboardShell } from '@/components/layout/DashboardShell'
import { useFinancial } from '@/lib/contexts/FinancialContext'
import { logout } from '@/app/actions/auth'
import { useRouter } from 'next/navigation'
import { User, Mail, CreditCard, LogOut, CheckCircle } from 'lucide-react'

export default function ProfilePage() {
  const { user, profile } = useFinancial()
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push('/login')
    router.refresh()
  }

  return (
    <DashboardShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Perfil</h1>
        <p className="text-slate-400 mt-1">Gerencie as informações da sua conta</p>
      </div>

      <div className="max-w-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-slate-800/80 mb-8">
          <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center font-bold text-3xl text-violet-400 border border-slate-700/50">
            {profile?.full_name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-xl font-bold text-white">{profile?.full_name || 'Carregando...'}</h3>
            <p className="text-slate-500 text-sm">{user?.email}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl text-violet-400">
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Nome Completo</p>
              <p className="text-sm font-medium text-white">{profile?.full_name || 'Não informado'}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl text-violet-400">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Endereço de E-mail</p>
              <p className="text-sm font-medium text-white">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl text-violet-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Moeda Padrão</p>
              <p className="text-sm font-medium text-white">{profile?.currency || 'BRL'}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl text-green-400">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Status da Conta</p>
              <p className="text-sm font-medium text-green-400">Ativa / Verificada</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-semibold hover:bg-red-500/20 transition-all mt-8"
        >
          <LogOut className="w-4 h-4" />
          Fazer Logout
        </button>
      </div>
    </DashboardShell>
  )
}
