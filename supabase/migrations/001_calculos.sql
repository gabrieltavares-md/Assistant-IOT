-- =============================================================
-- IOT Assist — Tabela de histórico de cálculos
--
-- Execute este script no Supabase Dashboard:
-- SQL Editor > New query > Cole o conteúdo > Run
-- =============================================================

-- Tabela: calculos
-- Armazena cada cálculo de indução anestésica do usuário logado.
CREATE TABLE IF NOT EXISTS public.calculos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dados_paciente JSONB NOT NULL,
  resultado JSONB NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índice para listar rápido por usuário e data
CREATE INDEX IF NOT EXISTS idx_calculos_user_criado
  ON public.calculos (user_id, criado_em DESC);

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.calculos ENABLE ROW LEVEL SECURITY;

-- Policy: usuário só pode ler seus próprios registros
CREATE POLICY "Usuário lê apenas seus cálculos"
  ON public.calculos
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: usuário só pode inserir com seu próprio user_id
CREATE POLICY "Usuário insere apenas para si"
  ON public.calculos
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: usuário pode deletar apenas seus próprios registros (opcional)
CREATE POLICY "Usuário deleta apenas seus cálculos"
  ON public.calculos
  FOR DELETE
  USING (auth.uid() = user_id);
