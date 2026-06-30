import * as Icons from 'lucide-react'

// Mapeamento simples de ícones populares para orçamento
export const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Utensils: Icons.Utensils,
  Car: Icons.Car,
  Activity: Icons.Activity,
  Home: Icons.Home,
  Sparkles: Icons.Sparkles,
  GraduationCap: Icons.GraduationCap,
  Briefcase: Icons.Briefcase,
  TrendingUp: Icons.TrendingUp,
  Laptop: Icons.Laptop,
  HelpCircle: Icons.HelpCircle,
  ShoppingBag: Icons.ShoppingBag,
  Heart: Icons.Heart,
  Plane: Icons.Plane,
  Gift: Icons.Gift,
  DollarSign: Icons.DollarSign,
  Coffee: Icons.Coffee,
  Tv: Icons.Tv,
  Users: Icons.Users,
}

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = iconMap[name] || Icons.HelpCircle
  return <IconComponent className={className} />
}
