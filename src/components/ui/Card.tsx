// Cartão visual reutilizável — usado para agrupar seções do formulário e resultado
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  // Variante visual: 'default' | 'danger' (vermelho) | 'warning' (amarelo) | 'success' (verde)
  variante?: 'default' | 'danger' | 'warning' | 'success'
}

const varianteClasses = {
  default: 'bg-white border-gray-200',
  danger:  'bg-red-50 border-red-300',
  warning: 'bg-amber-50 border-amber-300',
  success: 'bg-green-50 border-green-300',
}

export default function Card({ children, className = '', variante = 'default' }: CardProps) {
  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${varianteClasses[variante]} ${className}`}>
      {children}
    </div>
  )
}
