# Job Tracker PWA

A comprehensive, AI-powered job application tracking system built as a Progressive Web App (PWA).

## Features

- **📧 Email Integration**: Automatically sync job applications from Gmail
- **📊 Dashboard**: Visualize your job search progress with charts and stats
- **🤖 AI-Powered**: Generate personalized outreach emails and get resume insights
- **🔍 Job Discovery**: Find new opportunities matching your profile
- **📱 PWA**: Install on mobile, works offline, push notifications
- **🔒 Secure**: OAuth authentication, encrypted data storage

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Drizzle ORM
- **Database**: PostgreSQL (Supabase)
- **Auth**: NextAuth.js with Google OAuth
- **AI**: OpenAI GPT-4
- **Deployment**: Vercel (Free Tier)

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd job-tracker
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env.local
```

Fill in the required environment variables:

#### Required Services (All Free Tier)

| Service | Purpose | Free Tier |
|---------|---------|-----------|
| [Vercel](https://vercel.com) | Hosting | 100GB bandwidth |
| [Supabase](https://supabase.com) | Database | 500MB |
| [Google Cloud](https://console.cloud.google.com) | OAuth | Free |
| [OpenAI](https://platform.openai.com) | AI | $5 credit |

### 3. Set Up Supabase Database

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings > Database > Connection String
4. Copy the connection string to `DATABASE_URL`

### 4. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create OAuth 2.0 credentials
3. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (local)
   - `https://your-domain.vercel.app/api/auth/callback/google` (production)
4. Enable Gmail API

### 5. Run Database Migrations

```bash
npm run db:push
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment to Vercel

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual Deploy

1. Push code to GitHub
2. Import project in [Vercel Dashboard](https://vercel.com/dashboard)
3. Add environment variables in Vercel settings
4. Deploy!

### Environment Variables for Vercel

```
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=<generate-random-string>
GOOGLE_CLIENT_ID=<from-google-cloud>
GOOGLE_CLIENT_SECRET=<from-google-cloud>
DATABASE_URL=<from-supabase>
NEXT_PUBLIC_SUPABASE_URL=<from-supabase>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<from-supabase>
SUPABASE_SERVICE_ROLE_KEY=<from-supabase>
OPENAI_API_KEY=<from-openai>
```

## Project Structure

```
job-tracker/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── api/             # API Routes
│   │   ├── dashboard/       # Dashboard page
│   │   ├── applications/    # Applications pages
│   │   └── ...
│   ├── components/          # React Components
│   │   └── ui/             # shadcn/ui components
│   ├── db/                 # Database schema & config
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities
│   └── types/              # TypeScript types
├── public/                 # Static assets
├── drizzle.config.ts       # Drizzle ORM config
└── package.json
```

## Core Features

### 1. Application Tracking
- Add applications manually or sync from Gmail
- Track status: Applied → Screening → Interview → Offer → Accepted/Rejected
- View timeline of status changes
- Set follow-up reminders

### 2. AI Email Generation
- Generate cold outreach emails
- Create referral requests
- Write follow-up emails
- Customize tone: formal, friendly, concise

### 3. Resume Analysis
- Upload and parse resumes
- ATS compatibility scoring
- Keyword matching against job descriptions
- Improvement suggestions

### 4. Job Discovery
- Search for new opportunities
- Filter by location, type, salary
- Get AI-powered recommendations
- Set up job alerts

### 5. PWA Features
- Install on mobile home screen
- Offline support
- Push notifications for:
  - New matching jobs
  - Application status changes
  - Follow-up reminders

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/applications` | GET, POST | List/create applications |
| `/api/applications/[id]` | GET, PATCH, DELETE | Manage single application |
| `/api/dashboard/stats` | GET | Get dashboard statistics |
| `/api/ai/generate-email` | POST | Generate AI email |
| `/api/resumes` | GET, POST | Manage resumes |
| `/api/auth/[...nextauth]` | ALL | Authentication |

## Database Schema

### Main Tables
- `users` - User accounts and preferences
- `applications` - Job applications
- `resumes` - Uploaded resumes
- `companies` - Company information
- `status_history` - Application status changes
- `parsed_emails` - Synced emails from Gmail
- `discovered_jobs` - Job listings from APIs
- `outreach_emails` - Generated emails

## Customization

### Adding New Features

1. **New API Route**: Create file in `src/app/api/[route]/route.ts`
2. **New Page**: Create folder in `src/app/[page]/page.tsx`
3. **New Component**: Create file in `src/components/[Component].tsx`
4. **Database Change**: Update `src/db/schema.ts`, then run `npm run db:push`

### Styling

Uses Tailwind CSS with shadcn/ui components. Customize in:
- `tailwind.config.ts` - Theme colors, fonts
- `src/app/globals.css` - Global styles

## Troubleshooting

### Common Issues

**Database connection fails**
- Check `DATABASE_URL` format
- Ensure Supabase project is active
- Verify IP restrictions in Supabase

**Google OAuth fails**
- Check redirect URIs match exactly
- Ensure Gmail API is enabled
- Verify OAuth consent screen is configured

**AI features not working**
- Check `OPENAI_API_KEY` is set
- Verify API key has credits
- Check browser console for errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use for personal or commercial projects.

## Support

For issues and feature requests, please open a GitHub issue.

---

Built with ❤️ for job seekers everywhere.
