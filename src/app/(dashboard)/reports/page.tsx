'use client'

import { useState } from 'react'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { useFinancial } from '@/lib/contexts/FinancialContext'
import { PeriodSelector } from '@/components/shared/PeriodSelector'
import { CategoryIcon } from '@/components/shared/CategoryIcon'
import { jsPDF } from 'jspdf'
import { FileText, Download, TrendingUp, TrendingDown, Calendar, Percent } from 'lucide-react'

export default function ReportsPage() {
  const { transactions, categories, selectedMonth, selectedYear } = useFinancial()
  const [isGenerating, setIsGenerating] = useState(false)

  // 1. Cálculos do Relatório
  const incomeTransactions = transactions.filter((t) => t.type === 'income')
  const expenseTransactions = transactions.filter((t) => t.type === 'expense')

  const totalIncome = incomeTransactions.reduce((sum, t) => sum + Number(t.amount), 0)
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + Number(t.amount), 0)
  const balance = totalIncome - totalExpense

  // Gastos por Categoria ordenados
  const expenseByCategory = transactions
    .filter((t) => t.type === 'expense' && t.category)
    .reduce((acc, t) => {
      const catName = t.category!.name
      const amount = Number(t.amount)
      if (!acc[catName]) {
        acc[catName] = { name: catName, value: 0 }
      }
      acc[catName].value += amount
      return acc
    }, {} as Record<string, { name: string; value: number }>)

  const sortedCategories = Object.values(expenseByCategory).sort((a, b) => b.value - a.value)

  // Exportação para PDF Client-side usando jsPDF
  const exportToPDF = () => {
    setIsGenerating(true)
    const doc = new jsPDF()

    // Estilo básico do PDF
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(22)
    doc.setTextColor(30, 41, 59) // slate-800
    doc.text('Relatório Financeiro Mensal', 14, 20)

    doc.setFontSize(12)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139) // slate-500
    doc.text(`Período: ${selectedMonth}/${selectedYear}`, 14, 28)
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 14, 34)

    // Linha horizontal divisória
    doc.setDrawColor(226, 232, 240) // slate-200
    doc.line(14, 40, 196, 40)

    // Tabela de Resumo Financeiro
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(30, 41, 59)
    doc.text('Resumo do Período', 14, 50)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.text(`Total de Receitas: R$ ${totalIncome.toFixed(2)}`, 14, 60)
    doc.text(`Total de Despesas: R$ ${totalExpense.toFixed(2)}`, 14, 68)
    doc.setFont('helvetica', 'bold')
    doc.text(`Balanço Geral: R$ ${balance.toFixed(2)}`, 14, 76)

    doc.setDrawColor(226, 232, 240)
    doc.line(14, 84, 196, 84)

    // Distribuição de Despesas por Categoria
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.text('Gastos por Categoria', 14, 94)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    let currentY = 104

    if (sortedCategories.length === 0) {
      doc.text('Nenhuma despesa registrada neste período.', 14, currentY)
    } else {
      sortedCategories.forEach((cat, idx) => {
        const percentage = totalExpense > 0 ? (cat.value / totalExpense) * 100 : 0
        doc.text(
          `${idx + 1}. ${cat.name}: R$ ${cat.value.toFixed(2)} (${percentage.toFixed(1)}%)`,
          14,
          currentY
        )
        currentY += 8
      })
    }

    // Salvar documento
    doc.save(`relatorio-financeiro-${selectedMonth}-${selectedYear}.pdf`)
    setIsGenerating(false)
  }

  return (
    <DashboardShell>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Relatórios</h1>
          <p className="text-slate-400 mt-1">Análise detalhada de receitas e despesas</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PeriodSelector />
          <button
            onClick={exportToPDF}
            disabled={isGenerating || transactions.length === 0}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium rounded-xl px-5 py-3 text-sm transition-all shadow-lg shadow-violet-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-5 h-5" />
            {isGenerating ? 'Exportando...' : 'Exportar PDF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Painel Resumo Estatístico */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white text-base mb-4">Fluxo de Caixa</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span>Entradas</span>
                </div>
                <span className="font-semibold text-green-400 text-sm">
                  R$ {totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <TrendingDown className="w-4 h-4 text-red-400" />
                  <span>Saídas</span>
                </div>
                <span className="font-semibold text-red-400 text-sm">
                  R$ {totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800/80 pt-4 mt-6 flex items-center justify-between">
            <span className="text-xs text-slate-500 uppercase font-semibold">Balanço Geral</span>
            <span className={`font-bold text-base ${balance >= 0 ? 'text-white' : 'text-red-400'}`}>
              R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Distribuição percentual em lista */}
        <div className="md:col-span-2 bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-6 shadow-xl">
          <h3 className="font-bold text-white text-base mb-6">Detalhamento dos Gastos</h3>
          <div className="space-y-4 max-h-72 overflow-y-auto pr-2">
            {sortedCategories.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-12">
                Nenhuma despesa registrada para o período.
              </p>
            ) : (
              sortedCategories.map((cat, index) => {
                const percentage = totalExpense > 0 ? (cat.value / totalExpense) * 100 : 0
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-300">{cat.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 text-xs">{percentage.toFixed(1)}%</span>
                        <span className="font-bold text-white">
                          R$ {cat.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                    {/* Barra de progresso representativa */}
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-violet-600 rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
