// Botão reutilizável com variantes visuais
import { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variante?: 'primario' | 'secundario' | 'perigo'
  tamanho?: 'normal' | 'grande'
  carregando?: boolean
}

const varianteClasses = {
  primario:   'bg-blue-800 text-white hover:bg-blue-900',
  secundario: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  perigo:     'bg-red-600 text-white hover:bg-red-700',
}

const tamanhoClasses = {
  normal: 'py-2.5 px-5 text-sm',
  grande: 'py-3.5 px-6 text-base',
}

export default function Button({
  children,
  variante = 'primario',
  tamanho = 'normal',
  carregando = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || carregando}
      className={`
        rounded-xl font-semibold transition-all duration-150 active:scale-95
        disabled:opacity-50 disabled:cursor-not-allowed
        ${varianteClasses[variante]}
        ${tamanhoClasses[tamanho]}
        ${className}
      `}
    >
      {carregando ? 'Aguarde...' : children}
    </button>
  )
}
