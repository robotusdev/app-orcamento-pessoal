'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { type User } from '@supabase/supabase-js'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  currency: string
}

export interface Category {
  id: string
  user_id: string | null
  name: string
  type: 'income' | 'expense'
  color: string
  icon: string
  is_default: boolean
}

export interface Transaction {
  id: string
  user_id: string
  category_id: string | null
  description: string
  amount: number
  type: 'income' | 'expense'
  date: string
  notes: string | null
  is_recurring: boolean
  recurrence_interval: 'daily' | 'weekly' | 'monthly' | 'yearly' | null
  category?: Category
}

export interface Budget {
  id: string
  user_id: string
  category_id: string
  amount: number
  month: number
  year: number
  category?: Category
}

interface FinancialContextType {
  user: User | null
  profile: Profile | null
  categories: Category[]
  transactions: Transaction[]
  budgets: Budget[]
  selectedMonth: number
  selectedYear: number
  loading: boolean
  error: string | null
  setPeriod: (month: number, year: number) => void
  fetchFinancialData: () => Promise<void>
  addTransaction: (transaction: Omit<Transaction, 'id' | 'user_id'>) => Promise<{ success: boolean; error?: string }>
  updateTransaction: (id: string, transaction: Partial<Transaction>) => Promise<{ success: boolean; error?: string }>
  deleteTransaction: (id: string) => Promise<{ success: boolean; error?: string }>
  addCategory: (category: Omit<Category, 'id' | 'user_id' | 'is_default'>) => Promise<{ success: boolean; error?: string }>
  updateCategory: (id: string, category: Partial<Category>) => Promise<{ success: boolean; error?: string }>
  deleteCategory: (id: string) => Promise<{ success: boolean; error?: string }>
  saveBudget: (category_id: string, amount: number) => Promise<{ success: boolean; error?: string }>
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined)

export function FinancialProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  
  const currentDate = new Date()
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear())
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const getInitialUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)
    }
    getInitialUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session) {
        setProfile(null)
        setTransactions([])
        setBudgets([])
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchFinancialData = async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    try {
      // 1. Obter Perfil
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      setProfile(profileData)

      // 2. Obter Categorias (Default ou específicas do usuário)
      const { data: categoriesData, error: catErr } = await supabase
        .from('categories')
        .select('*')
        .or(`is_default.eq.true,user_id.eq.${user.id}`)
        .order('name', { ascending: true })
      
      if (catErr) throw catErr
      setCategories(categoriesData || [])

      // 3. Obter Transações do período selecionado
      const firstDay = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`
      const lastDay = new Date(selectedYear, selectedMonth, 0).getDate()
      const endDay = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

      const { data: transData, error: transErr } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', firstDay)
        .lte('date', endDay)
        .order('date', { ascending: false })

      if (transErr) throw transErr

      // 4. Obter Budgets do período selecionado
      const { data: budgetsData, error: budgErr } = await supabase
        .from('budgets')
        .select('*')
        .eq('user_id', user.id)
        .eq('month', selectedMonth)
        .eq('year', selectedYear)

      if (budgErr) throw budgErr

      // Mapear categorias para transações e orçamentos localmente
      const catsMap = new Map((categoriesData || []).map(c => [c.id, c]))
      
      const mappedTransactions = (transData || []).map(t => ({
        ...t,
        category: t.category_id ? catsMap.get(t.category_id) : undefined
      }))

      const mappedBudgets = (budgetsData || []).map(b => ({
        ...b,
        category: catsMap.get(b.category_id)
      }))

      setTransactions(mappedTransactions)
      setBudgets(mappedBudgets)

    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados financeiros')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchFinancialData()
    }
  }, [user, selectedMonth, selectedYear])

  const setPeriod = (month: number, year: number) => {
    setSelectedMonth(month)
    setSelectedYear(year)
  }

  // Ações de Transações
  const addTransaction = async (tx: Omit<Transaction, 'id' | 'user_id'>) => {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert([{ ...tx, user_id: user?.id }])
        .select()
        .single()

      if (error) throw error
      await fetchFinancialData()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  const updateTransaction = async (id: string, tx: Partial<Transaction>) => {
    try {
      const { error } = await supabase
        .from('transactions')
        .update(tx)
        .eq('id', id)
        .eq('user_id', user?.id)

      if (error) throw error
      await fetchFinancialData()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  const deleteTransaction = async (id: string) => {
    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id)

      if (error) throw error
      await fetchFinancialData()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  // Ações de Categorias
  const addCategory = async (cat: Omit<Category, 'id' | 'user_id' | 'is_default'>) => {
    try {
      const { error } = await supabase
        .from('categories')
        .insert([{ ...cat, user_id: user?.id, is_default: false }])

      if (error) throw error
      await fetchFinancialData()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  const updateCategory = async (id: string, cat: Partial<Category>) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update(cat)
        .eq('id', id)
        .eq('user_id', user?.id)

      if (error) throw error
      await fetchFinancialData()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id)

      if (error) throw error
      await fetchFinancialData()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  // Salvar/Editar Orçamento
  const saveBudget = async (category_id: string, amount: number) => {
    try {
      const { data: existing } = await supabase
        .from('budgets')
        .select('id')
        .eq('user_id', user?.id)
        .eq('category_id', category_id)
        .eq('month', selectedMonth)
        .eq('year', selectedYear)
        .maybeSingle()

      if (existing) {
        const { error } = await supabase
          .from('budgets')
          .update({ amount })
          .eq('id', existing.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('budgets')
          .insert([{
            user_id: user?.id,
            category_id,
            amount,
            month: selectedMonth,
            year: selectedYear
          }])
        if (error) throw error
      }

      await fetchFinancialData()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  return (
    <FinancialContext.Provider value={{
      user,
      profile,
      categories,
      transactions,
      budgets,
      selectedMonth,
      selectedYear,
      loading,
      error,
      setPeriod,
      fetchFinancialData,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      saveBudget
    }}>
      {children}
    </FinancialContext.Provider>
  )
}

export function useFinancial() {
  const context = useContext(FinancialContext)
  if (context === undefined) {
    throw new Error('useFinancial deve ser usado dentro de um FinancialProvider')
  }
  return context
}
