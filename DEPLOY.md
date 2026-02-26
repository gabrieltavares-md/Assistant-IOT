# Deploy — IOT Assist (Vercel)

Passo a passo para publicar o app na Vercel e configurar autenticação em produção.

## 1. Conectar o repositório à Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login.
2. **Add New** → **Project**.
3. Importe o repositório Git do projeto (GitHub/GitLab/Bitbucket).
4. **Framework Preset**: Next.js (detectado automaticamente).
5. Não altere **Root Directory** se o app estiver na raiz do repo.

## 2. Variáveis de ambiente

Em **Settings** do projeto → **Environment Variables**, adicione:

| Nome | Valor | Ambiente |
|------|--------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do seu projeto Supabase (ex: `https://xxx.supabase.co`) | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave **anon public** do Supabase (Settings → API) | Production, Preview |

Depois, faça um novo **Redeploy** para as variáveis serem aplicadas.

## 3. Redirect URIs (Google OAuth)

Após o primeiro deploy, a Vercel vai fornecer uma URL de produção (ex: `https://seu-app.vercel.app`).

### 3.1 Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services** → **Credentials**.
2. Edite o **OAuth 2.0 Client ID** usado pelo Supabase.
3. Em **Authorized redirect URIs**, adicione:
   - `https://seu-app.vercel.app/auth/callback`  
   (Ou a URL que o Supabase exige; normalmente o redirect é para o Supabase, não para o app. Confira no Supabase → Authentication → URL Configuration.)
4. Em **Authorized JavaScript origins**, adicione:
   - `https://seu-app.vercel.app`
5. Salve.

### 3.2 Supabase

1. Dashboard Supabase → **Authentication** → **URL Configuration**.
2. Em **Redirect URLs**, adicione:
   - `https://seu-app.vercel.app/auth/callback`
   - `https://seu-app.vercel.app/**`
3. Em **Site URL**, defina: `https://seu-app.vercel.app`.
4. Salve.

Assim, o login com Google funcionará em produção.

## 4. Banco de dados

Antes de usar o histórico em produção, execute a migração no Supabase:

1. Supabase Dashboard → **SQL Editor** → **New query**.
2. Cole o conteúdo de `supabase/migrations/001_calculos.sql`.
3. **Run**.

## 5. Conferência pós-deploy

- [ ] Página inicial carrega.
- [ ] Calculadora preenche e gera resultado.
- [ ] **Entrar com Google** abre o fluxo OAuth e volta ao app logado.
- [ ] Um cálculo feito logado aparece em **Histórico**.
- [ ] Visitante sem login: limite de 3 cálculos/dia (cookie).

Se algo falhar, confira o **Runtime Logs** no dashboard da Vercel e o **Logs** do Supabase (Auth).
