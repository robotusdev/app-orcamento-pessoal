'use client'

import { useFinancial } from '@/lib/contexts/FinancialContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { PeriodSelector } from '@/components/shared/PeriodSelector'
import { CategoryIcon } from '@/components/shared/CategoryIcon'
import { TrendingUp, TrendingDown, DollarSign, Wallet } from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'

export default function DashboardPage() {
  const { transactions, loading } = useFinancial()

  // 1. Cálculos de Balanço Geral
  const incomeTotal = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const expenseTotal = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const balance = incomeTotal - expenseTotal
  const savingsRate = incomeTotal > 0 ? ((incomeTotal - expenseTotal) / incomeTotal) * 100 : 0

  // 2. Gráfico de Pizza: Gastos por Categoria
  const expenseByCategory = transactions
    .filter((t) => t.type === 'expense' && t.category)
    .reduce((acc, t) => {
      const catName = t.category!.name
      const amount = Number(t.amount)
      const color = t.category!.color
      
      if (!acc[catName]) {
        acc[catName] = { name: catName, value: 0, color }
      }
      acc[catName].value += amount
      return acc
    }, {} as Record<string, { name: string; value: number; color: string }>)

  const pieData = Object.values(expenseByCategory)

  // 3. Gráfico de Barras/Área: Evolução de Entradas vs Saídas do Mês Atual
  // Mostramos a evolução diária agregada do mês selecionado
  const dailyFlow = transactions.reduce((acc, t) => {
    const day = new Date(t.date).getUTCDate()
    if (!acc[day]) {
      acc[day] = { day: `Dia ${day}`, Receitas: 0, Despesas: 0 }
    }
    if (t.type === 'income') {
      acc[day].Receitas += Number(t.amount)
    } else {
      acc[day].Despesas += Number(t.amount)
    }
    return acc
  }, {} as Record<number, { day: string; Receitas: number; Despesas: number }>)

  const areaData = Object.values(dailyFlow).sort((a, b) => {
    const dayA = parseInt(a.day.replace('Dia ', ''))
    const dayB = parseInt(b.day.replace('Dia ', ''))
    return dayA - dayB
  })

  // Transações recentes (últimas 5)
  const recentTransactions = [...transactions].slice(0, 5)

  return (
    <DashboardShell>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-slate-400 mt-1">Visão geral da sua saúde financeira</p>
        </div>
        <PeriodSelector />
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* Card Saldo Total */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-5 hover:border-slate-700/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Saldo Atual</span>
            <div className="p-2 bg-violet-600/10 text-violet-400 rounded-xl">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <h3 className={`text-2xl font-bold ${balance >= 0 ? 'text-white' : 'text-red-400'}`}>
            R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-slate-500 mt-1">Saldo restante para o mês</p>
        </div>

        {/* Card Receitas */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-5 hover:border-slate-700/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Receitas</span>
            <div className="p-2 bg-green-500/10 text-green-400 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-green-400">
            + R$ {incomeTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-slate-500 mt-1">Faturamento total do período</p>
        </div>

        {/* Card Despesas */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-5 hover:border-slate-700/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Despesas</span>
            <div className="p-2 bg-red-500/10 text-red-400 rounded-xl">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-red-400">
            - R$ {expenseTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-slate-500 mt-1">Saídas totais do período</p>
        </div>

        {/* Card Taxa de Economia */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-5 hover:border-slate-700/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Taxa de Poupança</span>
            <div className="p-2 bg-indigo-600/10 text-indigo-400 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white">
            {savingsRate >= 0 ? savingsRate.toFixed(1) : 0}%
          </h3>
          <p className="text-xs text-slate-500 mt-1">Percentual poupado das receitas</p>
        </div>
      </div>

      {/* Seção de Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Gráfico Diário de Fluxo */}
        <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 shadow-xl flex flex-col">
          <h3 className="font-bold text-white text-base mb-6">Evolução do Mês (Entradas x Saídas)</h3>
          <div className="h-72 w-full mt-auto">
            {loading || areaData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                Aguardando lançamentos para compilar o fluxo diário.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={areaData}>
                  <defs>
                    <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff' }} />
                  <Area type="monotone" dataKey="Receitas" stroke="#10b981" fillOpacity={1} fill="url(#colorInc)" strokeWidth={2} />
                  <Area type="monotone" dataKey="Despesas" stroke="#ef4444" fillOpacity={1} fill="url(#colorExp)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Gráfico de Pizza: Gastos por Categoria */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 shadow-xl flex flex-col">
          <h3 className="font-bold text-white text-base mb-6">Gastos por Categoria</h3>
          <div className="h-72 w-full mt-auto flex items-center justify-center">
            {loading || pieData.length === 0 ? (
              <div className="text-slate-500 text-sm">Sem gastos registrados no período.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => `R$ ${Number(val).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
                  <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Últimas Transações */}
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 shadow-xl">
        <h3 className="font-bold text-white text-base mb-6">Transações Recentes</h3>
        <div className="space-y-3.5">
          {loading ? (
            [...Array(3)].map((_, idx) => (
              <div key={idx} className="h-14 bg-slate-900/10 border border-slate-800/20 rounded-2xl animate-pulse" />
            ))
          ) : recentTransactions.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">
              Nenhuma transação cadastrada até o momento.
            </p>
          ) : (
            recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-4 bg-slate-950/40 border border-slate-800/60 rounded-2xl hover:border-slate-700/30 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: tx.category?.color + '20', color: tx.category?.color }}
                  >
                    <CategoryIcon name={tx.category?.icon || 'HelpCircle'} className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-sm">{tx.description}</h4>
                    <span className="text-xs text-slate-500">
                      {new Date(tx.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                    </span>
                  </div>
                </div>
                <span className={`font-bold text-sm ${tx.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                  {tx.type === 'income' ? '+' : '-'} R$ {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
