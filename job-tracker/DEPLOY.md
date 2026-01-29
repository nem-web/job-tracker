# Deployment Guide - Job Tracker PWA

## Free Tier Services Used

| Service | Purpose | Free Tier Limits |
|---------|---------|-----------------|
| **Vercel** | Hosting | 100GB bandwidth, unlimited sites |
| **Supabase** | PostgreSQL Database | 500MB storage, unlimited API requests |
| **Google Cloud** | OAuth Authentication | Free |
| **OpenAI** | AI Email Generation | $5 credit for new accounts |

---

## Step-by-Step Deployment

### 1. Set Up Supabase Database (Free)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click "New Project"
3. Enter project name: `job-tracker`
4. Choose a region close to you
5. Wait for the database to be created (~2 minutes)

6. Get your database connection string:
   - Go to Settings → Database
   - Under "Connection string", select "URI"
   - Copy the connection string
   - Replace `[YOUR-PASSWORD]` with your database password

7. Save for later: `DATABASE_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres`

### 2. Set Up Google OAuth (Free)

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select existing
3. Enable the Gmail API:
   - Go to APIs & Services → Library
   - Search for "Gmail API" and click Enable

4. Create OAuth 2.0 credentials:
   - Go to APIs & Services → Credentials
   - Click "Create Credentials" → "OAuth 2.0 Client ID"
   - Configure consent screen (External)
   - Application name: "Job Tracker"
   - User support email: your email
   - Developer contact: your email
   - Scopes: Add `https://www.googleapis.com/auth/gmail.readonly`

5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (for local dev)
   - `https://your-app.vercel.app/api/auth/callback/google` (for production)

6. Copy Client ID and Client Secret

### 3. Set Up OpenAI (Free $5 Credit)

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an account
3. Go to API Keys → Create new secret key
4. Copy the API key

### 4. Deploy to Vercel (Free)

#### Option A: One-Click Deploy (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyourusername%2Fjob-tracker)

#### Option B: Manual Deploy

1. Push code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/job-tracker.git
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com)
3. Click "Add New Project"
4. Import your GitHub repository
5. Configure environment variables (see below)
6. Click Deploy

### 5. Configure Environment Variables in Vercel

Add these environment variables in Vercel Dashboard → Settings → Environment Variables:

```
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=<generate-random-string-at-least-32-chars>
GOOGLE_CLIENT_ID=<from-google-cloud>
GOOGLE_CLIENT_SECRET=<from-google-cloud>
DATABASE_URL=<from-supabase>
NEXT_PUBLIC_SUPABASE_URL=<from-supabase>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<from-supabase>
SUPABASE_SERVICE_ROLE_KEY=<from-supabase>
OPENAI_API_KEY=<from-openai>
```

Generate a random secret:
```bash
openssl rand -base64 32
```

### 6. Run Database Migrations

After deployment, run migrations:

```bash
# Install Vercel CLI
npm i -g vercel

# Link to your project
vercel link

# Run migration
vercel env pull .env.local
npm run db:push
```

Or manually run SQL in Supabase SQL Editor:

```sql
-- Run the schema from src/db/schema.ts
-- Copy the CREATE TABLE statements and run them
```

### 7. Configure Custom Domain (Optional)

1. In Vercel Dashboard → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

---

## Post-Deployment Setup

### 1. Update Google OAuth Redirect URIs

After deployment, update your Google OAuth redirect URIs:
- Add: `https://your-app.vercel.app/api/auth/callback/google`

### 2. Test the Application

1. Visit your deployed URL
2. Click "Sign in with Google"
3. Authorize Gmail access
4. Start tracking applications!

---

## Troubleshooting

### Database Connection Issues

```
Error: connection refused
```

**Solution:**
- Check DATABASE_URL format
- Ensure Supabase project is active
- Try resetting database password in Supabase

### OAuth Issues

```
Error: redirect_uri_mismatch
```

**Solution:**
- Ensure redirect URI matches exactly (including https)
- Add both www and non-www versions
- Wait 5 minutes for changes to propagate

### AI Features Not Working

```
Error: OpenAI API key invalid
```

**Solution:**
- Check OPENAI_API_KEY is set correctly
- Verify you have API credits
- Check OpenAI dashboard for usage

---

## Monitoring & Limits

### Vercel Free Tier
- 100GB bandwidth/month
- 10,000 serverless function invocations/day
- Builds: 6,000 minutes/month

### Supabase Free Tier
- 500MB database storage
- 1GB file storage
- 2GB bandwidth/month
- 500K API requests/month

### OpenAI Free Tier
- $5 credit for new accounts
- ~500 email generations with GPT-4-mini

---

## Updating Your Deployment

```bash
# Make changes locally
git add .
git commit -m "Your changes"
git push origin main

# Vercel will auto-deploy!
```

---

## Support

For issues:
1. Check Vercel logs: Dashboard → Deployments → Logs
2. Check browser console for errors
3. Open an issue on GitHub

---

**Your Job Tracker PWA is now live! 🎉**
