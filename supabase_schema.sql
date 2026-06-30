-- 1. Habilitar UUID-OSSP se necessário
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Criar tabela de profiles (perfis de usuário)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    currency TEXT DEFAULT 'BRL',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Criar tabela de categories (categorias)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    color TEXT NOT NULL,
    icon TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Criar tabela de transactions (transações)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    date DATE NOT NULL,
    notes TEXT,
    is_recurring BOOLEAN DEFAULT false NOT NULL,
    recurrence_interval TEXT CHECK (recurrence_interval IN ('daily', 'weekly', 'monthly', 'yearly')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Criar tabela de budgets (orçamentos mensais)
CREATE TABLE IF NOT EXISTS public.budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_user_category_month_year UNIQUE (user_id, category_id, month, year)
);

-- 6. Ativar RLS (Row Level Security) em todas as tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;

-- 7. Criar políticas de segurança de linha (RLS Policies)

-- Perfis: Usuários leem e editam apenas seus próprios perfis
CREATE POLICY "Permitir leitura do próprio perfil" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Permitir atualização do próprio perfil" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Categorias: Usuários leem categorias globais (is_default = true) ou suas próprias
CREATE POLICY "Permitir leitura de categorias padrão ou próprias" ON public.categories
    FOR SELECT USING (is_default = true OR auth.uid() = user_id);

CREATE POLICY "Permitir inserção de categorias próprias" ON public.categories
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Permitir atualização de categorias próprias" ON public.categories
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Permitir exclusão de categorias próprias" ON public.categories
    FOR DELETE USING (auth.uid() = user_id);

-- Transações: Usuários interagem apenas com suas próprias transações
CREATE POLICY "Permitir tudo nas próprias transações" ON public.transactions
    FOR ALL USING (auth.uid() = user_id);

-- Orçamentos: Usuários gerenciam apenas seus próprios orçamentos
CREATE POLICY "Permitir tudo nos próprios orçamentos" ON public.budgets
    FOR ALL USING (auth.uid() = user_id);

-- 8. Função e Trigger para criar perfil automaticamente após registro
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url, currency)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Usuário'),
        new.raw_user_meta_data->>'avatar_url',
        'BRL'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 9. Inserção de categorias padrão pré-definidas
INSERT INTO public.categories (name, type, color, icon, is_default) VALUES
('Alimentação', 'expense', '#ef4444', 'Utensils', true),
('Transporte', 'expense', '#3b82f6', 'Car', true),
('Saúde', 'expense', '#10b981', 'Activity', true),
('Moradia', 'expense', '#f59e0b', 'Home', true),
('Lazer', 'expense', '#8b5cf6', 'Sparkles', true),
('Educação', 'expense', '#ec4899', 'GraduationCap', true),
('Salário', 'income', '#10b981', 'Briefcase', true),
('Investimentos', 'income', '#6366f1', 'TrendingUp', true),
('Freelance', 'income', '#14b8a6', 'Laptop', true),
('Outros', 'expense', '#6b7280', 'HelpCircle', true);
