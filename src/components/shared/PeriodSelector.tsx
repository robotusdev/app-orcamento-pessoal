'use client'

import { useFinancial } from '@/lib/contexts/FinancialContext'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'

const months = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

export function PeriodSelector() {
  const { selectedMonth, selectedYear, setPeriod } = useFinancial()

  const handlePrevious = () => {
    if (selectedMonth === 1) {
      setPeriod(12, selectedYear - 1)
    } else {
      setPeriod(selectedMonth - 1, selectedYear)
    }
  }

  const handleNext = () => {
    if (selectedMonth === 12) {
      setPeriod(1, selectedYear + 1)
    } else {
      setPeriod(selectedMonth + 1, selectedYear)
    }
  }

  return (
    <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800/80 px-4 py-2.5 rounded-2xl backdrop-blur-sm shadow-md">
      <Calendar className="w-5 h-5 text-violet-400" />
      
      <button
        onClick={handlePrevious}
        className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <span className="text-sm font-medium text-white min-w-[120px] text-center">
        {months[selectedMonth - 1]} {selectedYear}
      </span>

      <button
        onClick={handleNext}
        className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  )
}
