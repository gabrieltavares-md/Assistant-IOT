'use client'
// =============================================================
// COMPONENTE DISCLAIMER — IOT Assist
//
// Exibe um aviso médico-legal obrigatório na primeira visita.
// Após o usuário aceitar, o aviso é guardado no localStorage
// e não aparece mais nas visitas seguintes.
//
// Por que localStorage e não cookie?
//   Para um aviso simples sem prazo, o localStorage é mais
//   direto — persiste até o usuário limpar o cache do navegador.
// =============================================================

import { useState, useEffect } from 'react'

const CHAVE_LOCALSTORAGE = 'iot_assist_disclaimer_aceito'

export default function Disclaimer() {
  // Controla se o modal está visível
  // Começa como false para evitar flash antes de checar o localStorage
  const [visivel, setVisivel] = useState(false)
  const [aceitando, setAceitando] = useState(false)

  // Verifica no localStorage se o usuário já aceitou
  useEffect(() => {
    const jaAceitou = localStorage.getItem(CHAVE_LOCALSTORAGE)
    if (!jaAceitou) {
      setVisivel(true) // Primeira visita: exibe o modal
    }
  }, [])

  function aceitar() {
    setAceitando(true)
    // Salva no localStorage para não exibir novamente
    localStorage.setItem(CHAVE_LOCALSTORAGE, 'true')
    // Pequeno delay para animação
    setTimeout(() => setVisivel(false), 200)
  }

  // Se já aceitou ou ainda não verificou, não renderiza nada
  if (!visivel) return null

  return (
    // Overlay: cobre toda a tela com fundo semitransparente escuro
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 px-4 py-6">

      {/* Modal */}
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Cabeçalho vermelho — chama atenção para o aviso */}
        <div className="bg-red-600 px-6 py-4">
          <div className="flex items-center gap-3">
            {/* Ícone de aviso */}
            <span className="text-white text-2xl font-bold">⚠</span>
            <h2 className="text-white font-bold text-lg leading-tight">
              Aviso Importante — Uso Profissional
            </h2>
          </div>
        </div>

        {/* Corpo do disclaimer */}
        <div className="px-6 py-5 space-y-4">
          <p className="text-gray-800 text-sm leading-relaxed">
            Este aplicativo é uma <strong>ferramenta de apoio à decisão clínica</strong>{' '}
            destinada exclusivamente a{' '}
            <strong>profissionais de saúde habilitados</strong>.
          </p>

          <p className="text-gray-700 text-sm leading-relaxed">
            As doses sugeridas são baseadas em referências bibliográficas publicadas
            (Miller's Anesthesia, Coté's Pediatric Anesthesia e outras fontes reconhecidas)
            e devem ser <strong>adaptadas à situação clínica individual de cada paciente</strong>.
          </p>

          <p className="text-gray-700 text-sm leading-relaxed">
            Este app <strong>não substitui</strong> o julgamento clínico individualizado,
            a consulta a literatura especializada ou a supervisão médica adequada.
          </p>

          {/* Caixa de destaque para a responsabilidade */}
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <p className="text-red-800 text-xs leading-relaxed">
              O autor e os desenvolvedores <strong>não se responsabilizam</strong> por decisões
              clínicas tomadas com base exclusiva neste aplicativo. O uso é de
              inteira responsabilidade do profissional de saúde.
            </p>
          </div>
        </div>

        {/* Rodapé com botão de aceite */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <button
            onClick={aceitar}
            disabled={aceitando}
            className={`
              w-full py-3 px-6 rounded-xl font-semibold text-white text-base
              transition-all duration-200
              ${aceitando
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 active:scale-95'
              }
            `}
          >
            {aceitando ? 'Aguarde...' : 'Li e compreendo — Continuar'}
          </button>
          <p className="text-center text-xs text-gray-400 mt-2">
            Este aviso não será exibido novamente neste dispositivo.
          </p>
        </div>

      </div>
    </div>
  )
}
