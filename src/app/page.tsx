// =============================================================
// LANDING PAGE — IOT Assist
//
// Primeira tela que o usuário vê ao acessar o app.
// Comunica o valor do app de forma clara e direta.
// =============================================================

import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="space-y-8 py-4">

      {/* Hero — apresentação principal */}
      <div className="text-center space-y-4 pt-4">
        <div className="text-6xl">🫁</div>
        <h1 className="text-3xl font-bold text-gray-900 leading-tight">
          IOT Assist
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed max-w-sm mx-auto">
          Calcule o protocolo de indução anestésica para intubação orotraqueal em segundos.
        </p>

        {/* Botão principal */}
        <Link href="/calculadora">
          <div className="inline-block bg-blue-800 text-white font-bold text-lg px-8 py-4 rounded-2xl mt-2 hover:bg-blue-900 transition-colors active:scale-95 cursor-pointer">
            Calcular agora →
          </div>
        </Link>

        <p className="text-xs text-gray-400 pt-1">
          3 cálculos gratuitos por dia · Login para uso ilimitado
        </p>
      </div>

      {/* Funcionalidades */}
      <div className="space-y-3">
        {[
          {
            emoji: '⚡',
            titulo: 'Rápido',
            desc: 'Protocolo completo em menos de 30 segundos',
          },
          {
            emoji: '🎯',
            titulo: 'Preciso',
            desc: 'Doses calculadas por peso, faixa etária e status hemodinâmico',
          },
          {
            emoji: '🛡️',
            titulo: 'Seguro',
            desc: 'Alertas automáticos de contraindicações e ajuste em choque grave',
          },
          {
            emoji: '📚',
            titulo: 'Baseado em evidências',
            desc: "Doses referenciadas em Miller's Anesthesia e Coté",
          },
        ].map((item) => (
          <div
            key={item.titulo}
            className="flex items-start gap-4 bg-white rounded-2xl border border-gray-200 p-4 shadow-sm"
          >
            <span className="text-2xl">{item.emoji}</span>
            <div>
              <p className="font-bold text-gray-900">{item.titulo}</p>
              <p className="text-sm text-gray-500 mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Aviso legal rápido */}
      <div className="text-center text-xs text-gray-400 pb-4">
        <p>Para uso exclusivo por profissionais de saúde.</p>
        <p>Não substitui o julgamento clínico individualizado.</p>
      </div>

    </div>
  )
}
