# RAG Assistant

A production-ready Retrieval-Augmented Generation (RAG) web application built with Next.js, Supabase, and OpenAI. Upload documents (PDF, TXT, CSV), index them with AI embeddings, and chat with your knowledge base.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-412991)

## ✨ Features

- **Document Management**: Upload PDFs, TXT files, CSVs, or paste text directly
- **AI-Powered Indexing**: Automatic chunking and embedding with OpenAI
- **Semantic Search**: Vector similarity search using pgvector
- **Chat Interface**: Streaming responses with source citations
- **Rich Formatting**: Tables, code blocks, and markdown rendering
- **Role-Based Access**: Admin and user roles with Row Level Security
- **Modern UI**: Beautiful dark theme with glassmorphism effects

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js App   │────▶│    Supabase     │     │     OpenAI      │
│   (Frontend +   │     │  (Auth + DB +   │     │  (Embeddings +  │
│    API Routes)  │     │    Storage)     │     │      Chat)      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- [Supabase account](https://supabase.com) (free tier works)
- [OpenAI API key](https://platform.openai.com/api-keys)

---

## 📦 Step 1: Clone & Install

```bash
# Clone the repository
git clone <your-repo-url>
cd rag-app

# Install dependencies
npm install
```

---

## 🔐 Step 2: Set Up Supabase

### 2.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Choose your organization and fill in:
   - **Project name**: `rag-app` (or any name)
   - **Database password**: Save this securely
   - **Region**: Choose closest to your users
4. Click **"Create new project"** and wait for setup (~2 minutes)

### 2.2 Get Your API Keys

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:

| Key | Where to Find | Description |
|-----|---------------|-------------|
| `Project URL` | Under "Project URL" | Your Supabase instance URL |
| `anon public` | Under "Project API keys" | Public client-side key |
| `service_role` | Under "Project API keys" (reveal) | Server-side admin key |

> ⚠️ **Never expose `service_role` key in client-side code!**

### 2.3 Enable pgvector Extension

1. Go to **Database** → **Extensions**
2. Search for `vector`
3. Toggle **ON** the `vector` extension

### 2.4 Run the Database Schema

1. Go to **SQL Editor** in your Supabase dashboard
2. Click **"New query"**
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql)
4. Paste and click **"Run"**

This creates:
- `profiles` table (user roles)
- `documents` table (uploaded files)
- `document_chunks` table (with vector embeddings)
- `match_documents` function (similarity search)
- Row Level Security policies
- Storage bucket for files

---

## 🤖 Step 3: Set Up OpenAI

### 3.1 Get Your API Key

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click **"Create new secret key"**
4. Name it (e.g., "RAG App") and copy the key

> 💡 **Tip**: OpenAI requires a payment method. The app uses:
> - `text-embedding-3-small` for embeddings (~$0.02 per 1M tokens)
> - `gpt-4o-mini` for chat (~$0.15 per 1M input tokens)

---

## ⚙️ Step 4: Configure Environment

1. Copy the example environment file:

```bash
cp .env.example .env.local
```

2. Edit `.env.local` with your values:

```env
# Supabase (from Step 2.2)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# OpenAI (from Step 3.1)
OPENAI_API_KEY=sk-proj-...

# Admin email (your email for admin access)
ADMIN_EMAIL=your-email@example.com
```

---

## 👤 Step 5: Create Admin User

Run the seed script to create your admin account:

```bash
npm run seed:admin
```

This will output:
```
🔧 Creating admin user: your-email@example.com
🔑 Default password: password
✅ Admin user created successfully!

📝 Login credentials:
   Email: your-email@example.com
   Password: password

⚠️  Please change your password after first login!
```

---

## 🏃 Step 6: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Routes

| Route | Description |
|-------|-------------|
| `/` | Home page |
| `/auth/login` | Login page |
| `/auth/signup` | Registration page |
| `/chat` | Chat interface (requires auth) |
| `/admin` | Admin panel (admins only) |

---

## 📁 Project Structure

```
rag-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/           # Chat API with streaming
│   │   │   ├── documents/      # Document CRUD + processing
│   │   │   └── auth/           # Auth endpoints
│   │   ├── admin/              # Admin dashboard
│   │   ├── auth/               # Login/Signup pages
│   │   └── chat/               # Chat interface
│   ├── lib/
│   │   ├── openai.ts           # OpenAI client & functions
│   │   ├── supabase/           # Supabase clients
│   │   ├── document-processor.ts
│   │   └── process-document.ts
│   └── middleware.ts           # Auth middleware
├── supabase/
│   └── schema.sql              # Database schema
├── scripts/
│   └── seed-admin.ts           # Admin user seeder
└── .env.example                # Environment template
```

---

## 🚢 Deploying to Vercel

### Option 1: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/rag-app)

### Option 2: Manual Deploy

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Select your repository
   - Click **"Import"**

3. **Configure Environment Variables**
   
   In Vercel project settings → **Environment Variables**, add:

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your service role key |
   | `OPENAI_API_KEY` | Your OpenAI key |
   | `ADMIN_EMAIL` | Your admin email |

4. **Deploy**
   - Click **"Deploy"**
   - Wait for build to complete (~1-2 minutes)

5. **Create Admin User (Post-Deploy)**
   
   After deployment, you'll need to manually create the admin user:
   - Go to Supabase → **Authentication** → **Users**
   - Click **"Add user"** → **"Create new user"**
   - Enter your admin email and password
   - Go to **SQL Editor** and run:
     ```sql
     UPDATE profiles SET role = 'admin' WHERE email = 'your-admin@email.com';
     ```

---

## 🔧 Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key (server only) |
| `OPENAI_API_KEY` | ✅ | OpenAI API key for embeddings & chat |
| `ADMIN_EMAIL` | ❌ | Email for the admin user (default: admin@example.com) |

---

## 📝 Usage

### As Admin

1. **Login** at `/auth/login` with your admin credentials
2. **Upload Documents** via the Admin panel at `/admin`
   - Drag & drop PDFs, TXTs, or CSVs
   - Or paste text directly
3. **Wait for Indexing** - documents are chunked and embedded automatically
4. **Monitor Status** - see processing status in the document list

### As User

1. **Sign Up** at `/auth/signup` (or login if you have an account)
2. **Chat** at `/chat` - ask questions about the uploaded documents
3. **Get Answers** with source citations showing where info came from

---

## 🛠️ Scripts

```bash
# Development
npm run dev          # Start dev server

# Production
npm run build        # Build for production
npm run start        # Start production server

# Utilities
npm run lint         # Run ESLint
npm run seed:admin   # Create admin user
```

---

## 📄 License

MIT License - feel free to use this for your own projects!
