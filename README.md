# Metrics Dashboard

A modern, secure metrics tracking dashboard built with Next.js 14 (App Router), Clerk authentication, and Supabase PostgreSQL database.

## Features

- **Secure Authentication**: Pre-built Clerk components with email/password and social login support
- **Row Level Security**: Supabase RLS policies ensure users only see their own data
- **Type-Safe**: Generated TypeScript types from database schema
- **Responsive Design**: Mobile-friendly interface built with Tailwind CSS
- **Real-Time Metrics**: View, sort, and filter your personal metrics
- **Data Import**: CSV import utility for bulk data loading

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Authentication**: Clerk
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel (recommended)

## Prerequisites

Before you begin, ensure you have:

- **Node.js** 18+ and npm installed
- A **Clerk account** ([clerk.com](https://clerk.com))
- A **Supabase account** ([supabase.com](https://supabase.com))

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Clerk

1. Go to [dashboard.clerk.com](https://dashboard.clerk.com)
2. Create a new application
3. Copy your API keys from the dashboard
4. In Clerk Dashboard, configure URLs:
   - Sign-in URL: `/sign-in`
   - Sign-up URL: `/sign-up`
   - After sign-in URL: `/dashboard`
   - After sign-up URL: `/dashboard`

### 3. Set Up Supabase

1. Go to [app.supabase.com](https://app.supabase.com)
2. Create a new project
3. Wait for the database to finish setting up (2-3 minutes)
4. Go to **Settings > API** to get your:
   - Project URL
   - Project ID
   - Anon/Public Key
   - Service Role Key (keep this secret!)

### 4. Run Database Migrations

1. In Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/migrations/001_initial_schema.sql`
3. Paste and execute the SQL
4. Verify that the `users` and `user_metrics` tables were created in **Table Editor**

### 5. Configure Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in your actual values:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_... # (Configure in step 6)

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_PROJECT_ID=xxx
```

### 6. Set Up Clerk Webhook

The webhook syncs users from Clerk to Supabase.

#### For Local Development (using ngrok)

1. Install ngrok: `npm install -g ngrok`
2. Start dev server: `npm run dev`
3. In a new terminal: `ngrok http 3000`
4. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
5. In Clerk Dashboard > Webhooks:
   - Click "Add Endpoint"
   - URL: `https://abc123.ngrok.io/api/webhooks/clerk`
   - Subscribe to: `user.created`, `user.updated`, `user.deleted`
   - Copy the **Signing Secret** to `.env.local` as `CLERK_WEBHOOK_SECRET`

#### For Production

1. Deploy your app first (see Deployment section)
2. Add webhook endpoint: `https://your-domain.com/api/webhooks/clerk`
3. Subscribe to same events
4. Add signing secret to production environment variables

### 7. Generate TypeScript Types

After running the migration, generate types from Supabase:

```bash
# Install Supabase CLI (if not already installed)
npm install -g supabase

# Generate types (replace YOUR_PROJECT_ID)
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > types/database.ts
```

**Note**: Re-run this whenever you change the database schema.

### 8. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Importing Data

Import metrics from a CSV file:

### CSV Format

```csv
email,metric_name,value,category
user@example.com,Code Quality,4,Development
user@example.com,Team Collaboration,5,Teamwork
user@example.com,Documentation,3,Development
```

**Requirements**:
- `email`: User's email address
- `metric_name`: Name of the metric
- `value`: Integer between 1 and 5
- `category`: Optional category

### Run Import

```bash
npm run import-data path/to/your/metrics.csv
```

## Testing

1. Visit http://localhost:3000
2. Click "Sign Up" and create an account
3. Check Supabase Table Editor - user should appear in `users` table
4. Import sample metrics using the import script
5. View metrics in the dashboard
6. Test with multiple users to verify data isolation

## Deployment to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add all environment variables from `.env.local`
5. Deploy
6. Update Clerk webhook URL to production domain

## Troubleshooting

**Users not syncing to Supabase**
- Check Clerk webhook logs
- Verify `CLERK_WEBHOOK_SECRET` is correct
- Ensure webhook URL is accessible

**"Unauthorized" errors**
- Check Clerk middleware configuration
- Verify RLS policies in Supabase
- Ensure user is authenticated

**TypeScript errors**
- Regenerate types: `npx supabase gen types typescript ...`
- Run `npm run build` to check errors

## Security

- Never commit `.env.local`
- Use service role key only server-side
- Always verify webhook signatures
- Keep RLS policies enabled

## License

MIT
