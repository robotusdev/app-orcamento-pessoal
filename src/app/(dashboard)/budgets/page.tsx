'use client'

import { useState } from 'react'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { useFinancial } from '@/lib/contexts/FinancialContext'
import { PeriodSelector } from '@/components/shared/PeriodSelector'
import { CategoryIcon } from '@/components/shared/CategoryIcon'
import { Edit3, Check, X, AlertTriangle, Info } from 'lucide-react'

export default function BudgetsPage() {
  const { categories, transactions, budgets, saveBudget, loading } = useFinancial()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Filtra apenas categorias de despesa
  const expenseCategories = categories.filter((c) => c.type === 'expense')

  const handleEdit = (categoryId: string, currentAmount: number) => {
    setEditingId(categoryId)
    setInputValue(currentAmount > 0 ? currentAmount.toString() : '')
  }

  const handleSave = async (categoryId: string) => {
    setError(null)
    const numericAmount = parseFloat(inputValue)

    if (isNaN(numericAmount) || numericAmount < 0) {
      setError('Por favor, insira um valor válido maior ou igual a zero.')
      return
    }

    const response = await saveBudget(categoryId, numericAmount)
    if (!response.success) {
      setError(response.error || 'Erro ao atualizar orçamento.')
    } else {
      setEditingId(null)
    }
  }

  return (
    <DashboardShell>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Orçamentos</h1>
          <p className="text-slate-400 mt-1">Defina limites mensais de gastos por categoria</p>
        </div>
        <PeriodSelector />
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 h-40 animate-pulse" />
          ))}
        </div>
      ) : expenseCategories.length === 0 ? (
        <div className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-12 text-center max-w-lg mx-auto">
          <Info className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Sem categorias de despesa</h3>
          <p className="text-slate-400 text-sm">
            Para definir limites de orçamento, primeiro crie categorias de despesa na aba de Categorias.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {expenseCategories.map((category) => {
            // Acha o limite configurado para esta categoria
            const budget = budgets.find((b) => b.category_id === category.id)
            const budgetAmount = budget ? budget.amount : 0

            // Soma os gastos reais desta categoria no mês selecionado
            const spent = transactions
              .filter((t) => t.category_id === category.id && t.type === 'expense')
              .reduce((sum, t) => sum + Number(t.amount), 0)

            const percent = budgetAmount > 0 ? Math.min((spent / budgetAmount) * 100, 100) : 0
            const isOverBudget = spent > budgetAmount && budgetAmount > 0
            const isWarning = spent >= budgetAmount * 0.8 && spent <= budgetAmount && budgetAmount > 0

            return (
              <div
                key={category.id}
                className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between hover:border-slate-700/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                        style={{ backgroundColor: category.color + '20', color: category.color }}
                      >
                        <CategoryIcon name={category.icon} className="w-5 h-5" />
                      </div>
                      <span className="font-semibold text-white text-sm">{category.name}</span>
                    </div>

                    {editingId === category.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.01"
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          className="w-24 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:ring-1 focus:ring-violet-500"
                          placeholder="Valor (R$)"
                        />
                        <button
                          onClick={() => handleSave(category.id)}
                          className="p-1.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg hover:bg-green-500/20 transition-all"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/20 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEdit(category.id, budgetAmount)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 hover:text-white transition-all hover:bg-slate-900"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Definir Limite
                      </button>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-2xl font-bold text-white">
                      R$ {spent.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-xs text-slate-500">
                      de{' '}
                      <strong className="text-slate-300">
                        R$ {budgetAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </strong>
                    </span>
                  </div>

                  {/* Barra de Progresso */}
                  <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden mb-2 border border-slate-900">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOverBudget
                          ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]'
                          : isWarning
                          ? 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.3)]'
                          : 'bg-gradient-to-r from-violet-600 to-indigo-600'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs mt-2">
                  <span className="text-slate-500">
                    {budgetAmount > 0 ? `${percent.toFixed(0)}% consumido` : 'Sem limite definido'}
                  </span>
                  {isOverBudget && (
                    <span className="text-red-400 flex items-center gap-1 font-medium animate-pulse">
                      <AlertTriangle className="w-3.5 h-3.5" /> Estourado
                    </span>
                  )}
                  {isWarning && (
                    <span className="text-yellow-400 flex items-center gap-1 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" /> Próximo do Limite
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </DashboardShell>
  )
}
