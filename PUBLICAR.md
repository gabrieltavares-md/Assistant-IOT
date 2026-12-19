# Testar e publicar — IOT Assist

## 1. Testar o site na sua máquina

No terminal, na pasta do projeto:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Confira:

- Página inicial → Calculadora → Preencher dados → Ver resultado
- Entrar com Google (se o Supabase estiver com Google OAuth configurado)
- Histórico (após ter rodado o SQL da tabela `calculos` no Supabase)

---

## 2. Publicar no GitHub

1. Crie um repositório novo no GitHub: [github.com/new](https://github.com/new)  
   - Nome, por exemplo: `iot-assist`  
   - **Não** marque “Add a README” (o projeto já tem arquivos)

2. Na pasta do projeto, adicione o remote e envie o código:

```bash
git remote add origin https://github.com/SEU_USUARIO/iot-assist.git
git branch -M main
git push -u origin main
```

(Substitua `SEU_USUARIO/iot-assist` pelo seu usuário e nome do repositório.)

---

## 3. Publicar na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login (pode usar “Continue with GitHub”).

2. **Add New** → **Project** → importe o repositório **iot-assist** (ou o nome que você usou).

3. Em **Environment Variables** adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = URL do projeto no Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = chave “anon public” do Supabase

4. Clique em **Deploy**. Ao terminar, você recebe uma URL (ex: `https://iot-assist-xxx.vercel.app`).

5. Para o **login com Google** funcionar em produção:
   - No **Supabase**: Authentication → URL Configuration → adicione em Redirect URLs a URL da Vercel + `/auth/callback` e em Site URL a URL da Vercel.
   - No **Google Cloud Console**: no OAuth 2.0 Client ID usado pelo Supabase, adicione em “Authorized JavaScript origins” a URL da Vercel.

Detalhes em **[DEPLOY.md](DEPLOY.md)**.

---

## Antes de usar em produção

- Rodar no Supabase o SQL em `supabase/migrations/001_calculos.sql` (cria a tabela e RLS do histórico).
