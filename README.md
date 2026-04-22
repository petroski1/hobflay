# Hobflay 🎬

Plataforma de streaming de filmes construída com Next.js 14, TypeScript, Tailwind CSS, Prisma e TMDB API.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind CSS |
| Banco de Dados | PostgreSQL + Prisma ORM |
| Autenticação | NextAuth.js (Credentials + Google OAuth) |
| API de Filmes | TMDB API v3 |
| Deploy | Vercel + Railway/Supabase |

## Funcionalidades

- **Home** — Hero rotativo + seções horizontais por categoria
- **Busca** — Busca em tempo real via TMDB com filtros por gênero
- **Detalhes** — Sinopse, elenco, trailer (YouTube embed), filmes similares
- **Autenticação** — Cadastro/Login com email+senha e Google OAuth
- **Favoritos** — Adicionar/remover filmes dos favoritos
- **Perfil** — Editar nome, ver status da assinatura
- **Admin** — Dashboard com estatísticas, lista de filmes e usuários
- **Cron Job** — Endpoint para atualização diária do catálogo via TMDB

## Pré-requisitos

- Node.js 18+
- PostgreSQL 14+ (ou Supabase / Railway)
- Conta no TMDB (gratuita)
- Conta no Google Cloud Console (para OAuth, opcional)

## Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/hobflay.git
cd hobflay
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` com seus valores (veja a seção abaixo).

### 4. Configure o banco de dados

```bash
# Gera o cliente Prisma
npm run db:generate

# Aplica as migrations (cria as tabelas)
npm run db:push
```

### 5. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`.

---

## Configuração das Variáveis de Ambiente

### DATABASE_URL
String de conexão PostgreSQL:
```
postgresql://user:password@localhost:5432/hobflay
```

Para Supabase: copie a **Connection String** em Project Settings > Database.  
Para Railway: copie a variável `DATABASE_URL` gerada automaticamente.

### NEXTAUTH_SECRET
Gere uma chave segura:
```bash
openssl rand -base64 32
```

### TMDB_API_KEY

1. Crie uma conta em [themoviedb.org](https://www.themoviedb.org/signup)
2. Vá em **Configurações → API → Criar → Developer**
3. Preencha o formulário (pode usar `http://localhost:3000` como URL)
4. Copie a **API Key (v3 auth)**

### GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET (opcional)

1. Acesse [console.cloud.google.com](https://console.cloud.google.com)
2. Crie um projeto → Credenciais → OAuth 2.0 → Aplicativo da Web
3. Adicione `http://localhost:3000/api/auth/callback/google` como URI de redirecionamento
4. Copie o Client ID e Client Secret

### CRON_SECRET
Gere uma string aleatória para proteger o endpoint do cron:
```bash
openssl rand -base64 32
```

---

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia em desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Inicia em produção |
| `npm run db:generate` | Gera o cliente Prisma |
| `npm run db:push` | Sincroniza schema com o banco |
| `npm run db:migrate` | Cria uma migration |
| `npm run db:studio` | Abre o Prisma Studio |

---

## Estrutura do Projeto

```
/app
  /api
    /auth/[...nextauth]  → NextAuth handler
    /auth/register       → Cadastro de usuários
    /favorites           → CRUD de favoritos
    /movies              → Listagem de filmes
    /movies/[id]         → Detalhe/edição de filme
    /user/profile        → Perfil do usuário
    /cron/update-catalog → Atualização do catálogo
  /(auth)
    /login               → Página de login
    /register            → Página de cadastro
  /(dashboard)
    /admin               → Dashboard admin
    /admin/movies        → Gerenciar filmes
    /admin/users         → Gerenciar usuários
  /(main)
    /page.tsx            → Página inicial
    /search              → Busca e exploração
    /movie/[id]          → Detalhe do filme
    /favorites           → Favoritos do usuário
    /profile             → Perfil do usuário
/components
  Navbar, Hero, MovieCard, MovieSection, VideoPlayer,
  FavoriteButton, Footer, Providers
  /ui  → Button, Input, Skeleton
/lib
  prisma.ts, tmdb.ts, auth.ts, validations.ts, utils.ts
/prisma
  schema.prisma
/types
  index.ts
```

---

## Deploy

### Vercel (Frontend)

1. Conecte o repositório ao Vercel
2. Adicione todas as variáveis de ambiente no painel do Vercel
3. Deploy automático a cada push

### Cron Job (Atualização diária)

No Vercel, configure um **Cron Job** em `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/update-catalog",
      "schedule": "0 6 * * *"
    }
  ]
}
```

Ou use qualquer serviço externo (cron-job.org, EasyCron) para chamar:
```
GET https://seu-dominio.com/api/cron/update-catalog
Authorization: Bearer {CRON_SECRET}
```

---

## Créditos

Este produto usa a API do The Movie Database (TMDB) mas não é endossado ou certificado pelo TMDB.

![TMDB Logo](https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg)
